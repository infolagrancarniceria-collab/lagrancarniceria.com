// Aplica las migraciones pendientes antes de `next build`, sin depender de la
// suerte con el bloqueo de Prisma.
//
// Problemas que resuelve:
// 1. DATABASE_URL suele ser la URL "pooled" de Neon (PgBouncer). El bloqueo de
//    sesión que toma `prisma migrate deploy` (pg_advisory_lock) puede quedar
//    pegado a una conexión del pool cuando un build se corta, y desde ahí todos
//    los builds fallan con P1002. Por eso migramos por la conexión directa.
// 2. Varios proyectos de Vercel compilan el mismo commit contra la misma base a
//    la vez. Quien no consigue el bloqueo en 10 s falla: reintentamos con espera.
// 3. Si el bloqueo lo tiene una sesión inactiva hace rato (huérfana), la
//    cerramos. Una migración en curso nunca está inactiva tanto tiempo.
import { spawnSync } from "node:child_process";
import { PrismaClient } from "@prisma/client";

const LLAVE_BLOQUEO = 72707369; // la que usa Prisma Migrate
const INTENTOS = 8;
const INACTIVA_SEG = Number(process.env.MIGRAR_INACTIVA_SEG ?? 90);

function urlDirecta() {
  const directa =
    process.env.DATABASE_URL_UNPOOLED ||
    process.env.POSTGRES_URL_NON_POOLING ||
    process.env.DIRECT_URL;
  if (directa) return directa;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Falta DATABASE_URL");
  try {
    const u = new URL(url);
    // Neon: ep-xxx-pooler.region.aws.neon.tech → ep-xxx.region.aws.neon.tech
    if (u.hostname.includes("-pooler.")) u.hostname = u.hostname.replace("-pooler.", ".");
    u.searchParams.delete("pgbouncer");
    return u.toString();
  } catch {
    return url;
  }
}

async function liberarBloqueoHuerfano(url) {
  const prisma = new PrismaClient({ datasources: { db: { url } } });
  try {
    const filas = await prisma.$queryRawUnsafe(
      `SELECT a.pid, a.state, EXTRACT(EPOCH FROM (now() - a.state_change))::int AS seg
         FROM pg_locks l JOIN pg_stat_activity a ON a.pid = l.pid
        WHERE l.locktype = 'advisory' AND l.granted AND l.objid = $1::oid AND a.pid <> pg_backend_pid()`,
      LLAVE_BLOQUEO,
    );
    for (const f of filas) {
      if (f.state !== "active" && f.seg >= INACTIVA_SEG) {
        console.log(`[migrar] bloqueo huérfano en pid ${f.pid} (${f.state}, ${f.seg}s): se cierra`);
        await prisma.$queryRawUnsafe(`SELECT pg_terminate_backend($1::int)`, Number(f.pid));
      } else {
        console.log(`[migrar] bloqueo en uso por pid ${f.pid} (${f.state}, ${f.seg}s): se espera`);
      }
    }
  } catch (e) {
    console.log(`[migrar] no se pudo revisar el bloqueo: ${e.message}`);
  } finally {
    await prisma.$disconnect();
  }
}

const url = urlDirecta();
for (let i = 1; i <= INTENTOS; i++) {
  const r = spawnSync("npx", ["prisma", "migrate", "deploy"], {
    env: { ...process.env, DATABASE_URL: url },
    encoding: "utf8",
  });
  process.stdout.write(r.stdout ?? "");
  process.stderr.write(r.stderr ?? "");
  if (r.status === 0) process.exit(0);
  const salida = `${r.stdout}${r.stderr}`;
  if (!salida.includes("P1002") || i === INTENTOS) process.exit(r.status ?? 1);
  await liberarBloqueoHuerfano(url);
  const espera = 5 * i + Math.floor(Math.random() * 10);
  console.log(`[migrar] intento ${i} sin bloqueo; reintento en ${espera}s`);
  await new Promise((res) => setTimeout(res, espera * 1000));
}
