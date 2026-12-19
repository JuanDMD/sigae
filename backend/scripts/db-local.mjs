// Base de datos PostgreSQL LOCAL para desarrollo, sin Docker ni cuentas en la nube.
// Usa PGlite (PostgreSQL compilado a WebAssembly) y la expone en 127.0.0.1:5433.
//
//   npm run db:local            -> inicia la base (la primera vez crea tablas + datos de prueba)
//   npm run db:local:reiniciar  -> borra los datos locales y vuelve a crearlos desde cero
//
// Los datos se guardan en backend/.db-local/ (ignorada por Git) y se conservan entre reinicios.
// SOLO PARA DESARROLLO: la versión publicada usa Neon (ver README).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';

const raizBackend = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const carpetaDatos = path.join(raizBackend, '.db-local');
const carpetaSql = path.join(raizBackend, '..', 'database');
const puerto = Number(process.env.DB_LOCAL_PUERTO ?? 5433);

if (process.argv.includes('--reiniciar')) {
  fs.rmSync(carpetaDatos, { recursive: true, force: true });
  console.log('↺ Datos locales borrados');
}

const db = await PGlite.create(carpetaDatos, { extensions: { pgcrypto } });

// Primera ejecución: si no existen las tablas, se cargan schema.sql y seed.sql.
const { rows } = await db.query("SELECT to_regclass('public.usuarios') IS NOT NULL AS existe");
if (!rows[0].existe) {
  for (const archivo of ['schema.sql', 'seed.sql']) {
    await db.exec(fs.readFileSync(path.join(carpetaSql, archivo), 'utf8'));
    console.log(`✔ ${archivo} cargado`);
  }
}

const servidor = new PGLiteSocketServer({ db, host: '127.0.0.1', port: puerto, maxConnections: 20 });
try {
  await servidor.start();
} catch (error) {
  console.error(`✖ No se pudo abrir el puerto ${puerto}: ${error.message}`);
  console.error('  ¿Ya hay otra base local abierta? Use otro puerto: set DB_LOCAL_PUERTO=5434');
  await db.close();
  process.exit(1);
}

console.log(`
✔ Base de datos local lista en 127.0.0.1:${puerto}
  En backend/.env use:
    DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:${puerto}/postgres
    DATABASE_SSL=false
  Deje esta terminal abierta y, en otra, ejecute: npm run start:dev
  Para detenerla: Ctrl + C
`);

async function cerrar() {
  await servidor.stop().catch(() => undefined);
  await db.close().catch(() => undefined);
  process.exit(0);
}
process.on('SIGINT', cerrar);
process.on('SIGTERM', cerrar);
