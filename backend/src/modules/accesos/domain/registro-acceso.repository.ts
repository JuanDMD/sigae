import { TipoMovimiento } from './politica-acceso';
import { NuevoRegistroAcceso, RegistroAcceso, RegistroAccesoVista } from './registro-acceso';

export const REGISTRO_ACCESO_REPOSITORY = Symbol('REGISTRO_ACCESO_REPOSITORY');

export interface RegistroAccesoRepository {
  registrar(registro: NuevoRegistroAcceso): Promise<RegistroAcceso>;
  ultimoMovimientoPermitido(credencialId: string, zonaId: string): Promise<TipoMovimiento | null>;
  listarPorEvento(eventoId: string, limite: number): Promise<RegistroAccesoVista[]>;
}
