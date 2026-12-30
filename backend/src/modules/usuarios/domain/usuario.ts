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

/**
 * Regla de negocio: nadie puede desactivar su propia cuenta. Así el sistema nunca se queda
 * sin un administrador que pueda volver a activar a los demás.
 * Devuelve el motivo del rechazo, o null si el cambio está permitido.
 */
export function validarCambioDeEstado(
  solicitanteId: string,
  usuarioId: string,
  activo: boolean,
): string | null {
  if (!activo && solicitanteId === usuarioId) {
    return 'No puede desactivar su propia cuenta';
  }
  return null;
}
