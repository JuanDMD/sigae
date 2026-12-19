import { Controller, Get, Inject } from '@nestjs/common';
import { Pool } from 'pg';
import { PG_POOL } from '../database/pg-pool.token';
import { Publico } from '../seguridad/publico.decorator';

/** Endpoint de salud: lo usan Render (healthcheck) y los clientes para probar la conexión. */
@Controller('salud')
export class SaludController {
  constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

  @Publico()
  @Get()
  async verificar() {
    let baseDatos = 'ok';
    try {
      await this.pool.query('SELECT 1');
    } catch {
      baseDatos = 'sin conexión';
    }
    return { estado: 'ok', baseDatos, fecha: new Date().toISOString() };
  }
}
