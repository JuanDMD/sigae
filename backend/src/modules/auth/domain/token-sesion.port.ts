import { UsuarioAutenticado } from '../../../shared/seguridad/usuario-autenticado';

/** Puerto para emitir el token de sesión (la implementación usa JWT). */
export const TOKEN_SESION = Symbol('TOKEN_SESION');

export interface TokenSesion {
  emitir(usuario: UsuarioAutenticado): Promise<string>;
}
