import { NuevoUsuario, Usuario, UsuarioConCredenciales } from './usuario';

/** Puerto (interfaz) de persistencia de usuarios. La infraestructura lo implementa. */
export const USUARIO_REPOSITORY = Symbol('USUARIO_REPOSITORY');

export interface UsuarioRepository {
  buscarPorEmail(email: string): Promise<UsuarioConCredenciales | null>;
  buscarPorId(id: string): Promise<Usuario | null>;
  listar(): Promise<Usuario[]>;
  crear(datos: NuevoUsuario): Promise<Usuario>;
}
