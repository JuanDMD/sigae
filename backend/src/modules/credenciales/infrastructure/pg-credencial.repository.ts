import { Inject, Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { esViolacionUnica, PG_POOL } from '../../../shared/database/pg-pool.token';
import { DomainError } from '../../../shared/domain/domain-error';
import {
  Credencial,
  CredencialVista,
  EstadoCredencial,
  NuevaCredencial,
  TipoCredencial,
} from '../domain/credencial';
import { CredencialRepository } from '../domain/credencial.repository';

interface FilaCredencial {
  id: string;
  evento_id: string;
  usuario_id: string;
  tipo: TipoCredencial;
  categoria: string;
  estado: EstadoCredencial;
  emitida_en: Date;
  zona_ids: string[];
}

interface FilaVista {
  id: string;
  tipo: TipoCredencial;
  categoria: string;
  estado: EstadoCredencial;
  emitida_en: Date;
  usuario_id: string;
  titular: string;
  documento: string | null;
  email: string;
  evento_id: string;
  evento: string;
  lugar: string;
  fecha_inicio: Date;
  fecha_fin: Date;
  zonas: { id: string; nombre: string }[];
}

const SELECT_VISTA = `
  SELECT c.id, c.tipo, c.categoria, c.estado, c.emitida_en,
         u.id AS usuario_id, u.nombre AS titular, u.documento, u.email,
         e.id AS evento_id, e.nombre AS evento, e.lugar, e.fecha_inicio, e.fecha_fin,
         COALESCE(
           json_agg(json_build_object('id', z.id, 'nombre', z.nombre) ORDER BY z.nombre)
             FILTER (WHERE z.id IS NOT NULL),
           '[]'
         ) AS zonas
  FROM credenciales c
  JOIN usuarios u ON u.id = c.usuario_id
  JOIN eventos  e ON e.id = c.evento_id
  LEFT JOIN credencial_zonas cz ON cz.credencial_id = c.id
  LEFT JOIN zonas z ON z.id = cz.zona_id`;
const GROUP_VISTA = 'GROUP BY c.id, u.id, e.id';

const vistaADominio = (f: FilaVista): CredencialVista => ({
  id: f.id,
  tipo: f.tipo,
  categoria: f.categoria,
  estado: f.estado,
  emitidaEn: f.emitida_en,
  titular: { id: f.usuario_id, nombre: f.titular, documento: f.documento, email: f.email },
  evento: {
    id: f.evento_id,
    nombre: f.evento,
    lugar: f.lugar,
    fechaInicio: f.fecha_inicio,
    fechaFin: f.fecha_fin,
  },
  zonas: f.zonas,
});

@Injectable()
export class PgCredencialRepository implements CredencialRepository {
  constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

  /** Inserta la credencial y sus zonas en una sola transacción. */
  async crear(d: NuevaCredencial): Promise<Credencial> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const { rows } = await client.query<Omit<FilaCredencial, 'zona_ids'>>(
        `INSERT INTO credenciales (evento_id, usuario_id, tipo, categoria)
         VALUES ($1, $2, $3, $4)
         RETURNING id, evento_id, usuario_id, tipo, categoria, estado, emitida_en`,
        [d.eventoId, d.usuarioId, d.tipo, d.categoria],
      );
      const fila = rows[0];
      await client.query(
        `INSERT INTO credencial_zonas (credencial_id, zona_id) SELECT $1, UNNEST($2::uuid[])`,
        [fila.id, d.zonaIds],
      );
      await client.query('COMMIT');
      return {
        id: fila.id,
        eventoId: fila.evento_id,
        usuarioId: fila.usuario_id,
        tipo: fila.tipo,
        categoria: fila.categoria,
        estado: fila.estado,
        emitidaEn: fila.emitida_en,
        zonaIds: d.zonaIds,
      };
    } catch (error) {
      await client.query('ROLLBACK');
      if (esViolacionUnica(error)) {
        throw new DomainError('CONFLICTO', 'El usuario ya tiene una credencial para este evento');
      }
      throw error;
    } finally {
      client.release();
    }
  }

  async buscarPorId(id: string): Promise<Credencial | null> {
    const { rows } = await this.pool.query<FilaCredencial>(
      `SELECT c.id, c.evento_id, c.usuario_id, c.tipo, c.categoria, c.estado, c.emitida_en,
              COALESCE(array_agg(cz.zona_id) FILTER (WHERE cz.zona_id IS NOT NULL), '{}') AS zona_ids
       FROM credenciales c
       LEFT JOIN credencial_zonas cz ON cz.credencial_id = c.id
       WHERE c.id = $1
       GROUP BY c.id`,
      [id],
    );
    const f = rows[0];
    if (!f) return null;
    return {
      id: f.id,
      eventoId: f.evento_id,
      usuarioId: f.usuario_id,
      tipo: f.tipo,
      categoria: f.categoria,
      estado: f.estado,
      emitidaEn: f.emitida_en,
      zonaIds: f.zona_ids,
    };
  }

  async obtenerVista(id: string): Promise<CredencialVista | null> {
    const { rows } = await this.pool.query<FilaVista>(
      `${SELECT_VISTA} WHERE c.id = $1 ${GROUP_VISTA}`,
      [id],
    );
    return rows[0] ? vistaADominio(rows[0]) : null;
  }

  async listarPorUsuario(usuarioId: string): Promise<CredencialVista[]> {
    const { rows } = await this.pool.query<FilaVista>(
      `${SELECT_VISTA} WHERE c.usuario_id = $1 ${GROUP_VISTA} ORDER BY e.fecha_inicio DESC`,
      [usuarioId],
    );
    return rows.map(vistaADominio);
  }

  async listarPorEvento(eventoId: string): Promise<CredencialVista[]> {
    const { rows } = await this.pool.query<FilaVista>(
      `${SELECT_VISTA} WHERE c.evento_id = $1 ${GROUP_VISTA} ORDER BY u.nombre`,
      [eventoId],
    );
    return rows.map(vistaADominio);
  }

  async cambiarEstado(id: string, estado: EstadoCredencial): Promise<void> {
    await this.pool.query('UPDATE credenciales SET estado = $2 WHERE id = $1', [id, estado]);
  }
}
