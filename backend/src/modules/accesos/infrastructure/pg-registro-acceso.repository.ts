import { Inject, Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { PG_POOL } from '../../../shared/database/pg-pool.token';
import { MotivoAcceso, TipoMovimiento } from '../domain/politica-acceso';
import {
  NuevoRegistroAcceso,
  RegistroAcceso,
  RegistroAccesoVista,
  ResultadoAcceso,
} from '../domain/registro-acceso';
import { RegistroAccesoRepository } from '../domain/registro-acceso.repository';

interface FilaVista {
  id: string;
  fecha: Date;
  tipo: TipoMovimiento;
  resultado: ResultadoAcceso;
  motivo: MotivoAcceso;
  zona: string;
  titular: string | null;
  categoria: string | null;
  operador: string;
  punto_control: string | null;
}

@Injectable()
export class PgRegistroAccesoRepository implements RegistroAccesoRepository {
  constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

  async registrar(r: NuevoRegistroAcceso): Promise<RegistroAcceso> {
    const { rows } = await this.pool.query<{ id: string; fecha: Date }>(
      `INSERT INTO registros_acceso
         (evento_id, zona_id, credencial_id, operador_id, tipo, resultado, motivo, punto_control)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, fecha`,
      [r.eventoId, r.zonaId, r.credencialId, r.operadorId, r.tipo, r.resultado, r.motivo, r.puntoControl],
    );
    return { ...r, id: String(rows[0].id), fecha: rows[0].fecha };
  }

  async ultimoMovimientoPermitido(credencialId: string, zonaId: string): Promise<TipoMovimiento | null> {
    const { rows } = await this.pool.query<{ tipo: TipoMovimiento }>(
      `SELECT tipo FROM registros_acceso
       WHERE credencial_id = $1 AND zona_id = $2 AND resultado = 'PERMITIDO'
       ORDER BY fecha DESC, id DESC
       LIMIT 1`,
      [credencialId, zonaId],
    );
    return rows[0]?.tipo ?? null;
  }

  async listarPorEvento(eventoId: string, limite: number): Promise<RegistroAccesoVista[]> {
    const { rows } = await this.pool.query<FilaVista>(
      `SELECT r.id, r.fecha, r.tipo, r.resultado, r.motivo, r.punto_control,
              z.nombre AS zona, u.nombre AS titular, c.categoria, o.nombre AS operador
       FROM registros_acceso r
       JOIN zonas z         ON z.id = r.zona_id
       JOIN usuarios o      ON o.id = r.operador_id
       LEFT JOIN credenciales c ON c.id = r.credencial_id
       LEFT JOIN usuarios u     ON u.id = c.usuario_id
       WHERE r.evento_id = $1
       ORDER BY r.fecha DESC, r.id DESC
       LIMIT $2`,
      [eventoId, limite],
    );
    return rows.map((f) => ({
      id: String(f.id),
      fecha: f.fecha,
      tipo: f.tipo,
      resultado: f.resultado,
      motivo: f.motivo,
      zona: f.zona,
      titular: f.titular,
      categoria: f.categoria,
      operador: f.operador,
      puntoControl: f.punto_control,
    }));
  }
}
