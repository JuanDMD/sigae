import { Inject, Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { esViolacionUnica, PG_POOL } from '../../../shared/database/pg-pool.token';
import { DomainError } from '../../../shared/domain/domain-error';
import { Evento, NuevaZona, NuevoEvento, Zona } from '../domain/evento';
import { EventoRepository } from '../domain/evento.repository';

interface FilaEvento {
  id: string;
  nombre: string;
  descripcion: string | null;
  lugar: string;
  fecha_inicio: Date;
  fecha_fin: Date;
  aforo: number;
}

interface FilaZona {
  id: string;
  evento_id: string;
  nombre: string;
  descripcion: string | null;
  aforo: number | null;
  ocupacion: string | number | null;
}

const COLUMNAS_EVENTO = 'id, nombre, descripcion, lugar, fecha_inicio, fecha_fin, aforo';
const SELECT_ZONA = `
  SELECT z.id, z.evento_id, z.nombre, z.descripcion, z.aforo, COALESCE(o.ocupacion, 0) AS ocupacion
  FROM zonas z
  LEFT JOIN v_ocupacion_zonas o ON o.zona_id = z.id`;

const eventoADominio = (f: FilaEvento): Evento => ({
  id: f.id,
  nombre: f.nombre,
  descripcion: f.descripcion,
  lugar: f.lugar,
  fechaInicio: f.fecha_inicio,
  fechaFin: f.fecha_fin,
  aforo: f.aforo,
});

const zonaADominio = (f: FilaZona): Zona => ({
  id: f.id,
  eventoId: f.evento_id,
  nombre: f.nombre,
  descripcion: f.descripcion,
  aforo: f.aforo,
  ocupacion: Number(f.ocupacion ?? 0),
});

@Injectable()
export class PgEventoRepository implements EventoRepository {
  constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

  async listar(): Promise<Evento[]> {
    const { rows } = await this.pool.query<FilaEvento>(
      `SELECT ${COLUMNAS_EVENTO} FROM eventos ORDER BY fecha_inicio DESC`,
    );
    return rows.map(eventoADominio);
  }

  async buscarPorId(id: string): Promise<Evento | null> {
    const { rows } = await this.pool.query<FilaEvento>(
      `SELECT ${COLUMNAS_EVENTO} FROM eventos WHERE id = $1`,
      [id],
    );
    return rows[0] ? eventoADominio(rows[0]) : null;
  }

  async crear(d: NuevoEvento): Promise<Evento> {
    const { rows } = await this.pool.query<FilaEvento>(
      `INSERT INTO eventos (nombre, descripcion, lugar, fecha_inicio, fecha_fin, aforo)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING ${COLUMNAS_EVENTO}`,
      [d.nombre, d.descripcion, d.lugar, d.fechaInicio, d.fechaFin, d.aforo],
    );
    return eventoADominio(rows[0]);
  }

  async listarZonas(eventoId: string): Promise<Zona[]> {
    const { rows } = await this.pool.query<FilaZona>(
      `${SELECT_ZONA} WHERE z.evento_id = $1 ORDER BY z.nombre`,
      [eventoId],
    );
    return rows.map(zonaADominio);
  }

  async buscarZona(zonaId: string): Promise<Zona | null> {
    const { rows } = await this.pool.query<FilaZona>(`${SELECT_ZONA} WHERE z.id = $1`, [zonaId]);
    return rows[0] ? zonaADominio(rows[0]) : null;
  }

  async crearZona(d: NuevaZona): Promise<Zona> {
    try {
      const { rows } = await this.pool.query<FilaZona>(
        `INSERT INTO zonas (evento_id, nombre, descripcion, aforo)
         VALUES ($1, $2, $3, $4)
         RETURNING id, evento_id, nombre, descripcion, aforo, 0 AS ocupacion`,
        [d.eventoId, d.nombre, d.descripcion, d.aforo],
      );
      return zonaADominio(rows[0]);
    } catch (error) {
      if (esViolacionUnica(error)) {
        throw new DomainError('CONFLICTO', 'Ya existe una zona con ese nombre en el evento');
      }
      throw error;
    }
  }
}
