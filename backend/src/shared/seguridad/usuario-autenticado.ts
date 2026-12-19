import { Rol } from '../domain/rol';

/** Datos del usuario que viajan dentro del JWT de sesión. */
export interface UsuarioAutenticado {
  sub: string;
  nombre: string;
  email: string;
  rol: Rol;
}
