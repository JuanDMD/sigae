import { Global, Inject, Logger, Module, OnApplicationShutdown } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Pool } from 'pg';
import { PG_POOL } from './pg-pool.token';

@Global()
@Module({
  providers: [
    {
      provide: PG_POOL,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const pool = new Pool({
          connectionString: config.getOrThrow<string>('DATABASE_URL'),
          ssl: config.get('DATABASE_SSL') === 'true' ? { rejectUnauthorized: false } : undefined,
          // Cierra conexiones inactivas antes de que el servidor (ej. Neon al suspenderse) las corte.
          idleTimeoutMillis: 10_000,
        });
        // Si la base corta una conexión inactiva, se descarta y se abre otra en la siguiente
        // consulta. Sin este manejador, Node.js detendría toda la API.
        pool.on('error', (error) => {
          new Logger('DatabaseModule').warn(`Conexión a la base descartada: ${error.message}`);
        });
        return pool;
      },
    },
  ],
  exports: [PG_POOL],
})
export class DatabaseModule implements OnApplicationShutdown {
  constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

  async onApplicationShutdown(): Promise<void> {
    await this.pool.end();
  }
}
