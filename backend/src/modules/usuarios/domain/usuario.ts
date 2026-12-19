import { Rol } from '../../../shared/domain/rol';

/** Entidad de dominio Usuario (sin dependencias de frameworks ni base de datos). */
export interface Usuario {
  id: string;
  nombre: string;
  email: string;
  documento: string | null;
  rol: Rol;
  activo: boolean;
  creadoEn: Date;
}

export interface UsuarioConCredenciales extends Usuario {
  passwordHash: string;
}

export interface NuevoUsuario {
  nombre: string;
  email: string;
  documento: string | null;
  passwordHash: string;
  rol: Rol;
}

export function normalizarEmail(email: string): string {
  return email.trim().toLowerCase();
}
