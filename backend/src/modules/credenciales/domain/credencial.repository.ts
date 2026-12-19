import { Credencial, CredencialVista, EstadoCredencial, NuevaCredencial } from './credencial';

export const CREDENCIAL_REPOSITORY = Symbol('CREDENCIAL_REPOSITORY');

export interface CredencialRepository {
  crear(datos: NuevaCredencial): Promise<Credencial>;
  buscarPorId(id: string): Promise<Credencial | null>;
  obtenerVista(id: string): Promise<CredencialVista | null>;
  listarPorUsuario(usuarioId: string): Promise<CredencialVista[]>;
  listarPorEvento(eventoId: string): Promise<CredencialVista[]>;
  cambiarEstado(id: string, estado: EstadoCredencial): Promise<void>;
}
