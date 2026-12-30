import { Inject, Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { esViolacionUnica, PG_POOL } from '../../../shared/database/pg-pool.token';
import { DomainError } from '../../../shared/domain/domain-error';
import { Rol } from '../../../shared/domain/rol';
import { NuevoUsuario, Usuario, UsuarioConCredenciales } from '../domain/usuario';
import { UsuarioRepository } from '../domain/usuario.repository';

interface FilaUsuario {
  id: string;
  nombre: string;
  email: string;
  documento: string | null;
  rol: Rol;
  activo: boolean;
  creado_en: Date;
  password_hash: string;
}

const COLUMNAS = 'id, nombre, email, documento, rol, activo, creado_en';

function aDominio(f: FilaUsuario): Usuario {
  return {
    id: f.id,
    nombre: f.nombre,
    email: f.email,
    documento: f.documento,
    rol: f.rol,
    activo: f.activo,
    creadoEn: f.creado_en,
  };
}

/** Adaptador de persistencia: implementa UsuarioRepository con SQL sobre PostgreSQL. */
@Injectable()
export class PgUsuarioRepository implements UsuarioRepository {
  constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

  async buscarPorEmail(email: string): Promise<UsuarioConCredenciales | null> {
    const { rows } = await this.pool.query<FilaUsuario>(
      `SELECT ${COLUMNAS}, password_hash FROM usuarios WHERE email = $1`,
      [email],
    );
    return rows[0] ? { ...aDominio(rows[0]), passwordHash: rows[0].password_hash } : null;
  }

  async buscarPorId(id: string): Promise<Usuario | null> {
    const { rows } = await this.pool.query<FilaUsuario>(
      `SELECT ${COLUMNAS} FROM usuarios WHERE id = $1`,
      [id],
    );
    return rows[0] ? aDominio(rows[0]) : null;
  }

  async listar(): Promise<Usuario[]> {
    const { rows } = await this.pool.query<FilaUsuario>(
      `SELECT ${COLUMNAS} FROM usuarios ORDER BY nombre`,
    );
    return rows.map(aDominio);
  }

  async cambiarEstado(id: string, activo: boolean): Promise<Usuario | null> {
    const { rows } = await this.pool.query<FilaUsuario>(
      `UPDATE usuarios SET activo = $2 WHERE id = $1 RETURNING ${COLUMNAS}`,
      [id, activo],
    );
    return rows[0] ? aDominio(rows[0]) : null;
  }

  async crear(d: NuevoUsuario): Promise<Usuario> {
    try {
      const { rows } = await this.pool.query<FilaUsuario>(
        `INSERT INTO usuarios (nombre, email, documento, password_hash, rol)
         VALUES ($1, $2, $3, $4, $5) RETURNING ${COLUMNAS}`,
        [d.nombre, d.email, d.documento, d.passwordHash, d.rol],
      );
      return aDominio(rows[0]);
    } catch (error) {
      if (esViolacionUnica(error)) throw new DomainError('CONFLICTO', 'El correo ya está registrado');
      throw error;
    }
  }
}
