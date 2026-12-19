// Crea las tablas (database/schema.sql) y carga los datos de prueba (database/seed.sql).
// Uso: npm run db:init            -> esquema + datos de prueba
//      npm run db:init -- --sin-seed -> solo esquema
const fs = require('node:fs');
const path = require('node:path');
const { Client } = require('pg');

try {
  process.loadEnvFile(path.join(__dirname, '..', '.env'));
} catch {
  // Sin archivo .env: se usan las variables de entorno del sistema.
}

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error('Falta la variable DATABASE_URL (ver backend/.env.example)');
  }
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
  });
  const carpeta = path.join(__dirname, '..', '..', 'database');
  const archivos = ['schema.sql'];
  if (!process.argv.includes('--sin-seed')) archivos.push('seed.sql');

  await client.connect();
  try {
    for (const archivo of archivos) {
      const sql = fs.readFileSync(path.join(carpeta, archivo), 'utf8');
      await client.query(sql);
      console.log(`✔ ${archivo} ejecutado`);
    }
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error('✖ Error inicializando la base de datos:', error.message);
  process.exit(1);
});
