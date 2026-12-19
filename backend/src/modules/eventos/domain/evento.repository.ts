import { Evento, NuevaZona, NuevoEvento, Zona } from './evento';

export const EVENTO_REPOSITORY = Symbol('EVENTO_REPOSITORY');

export interface EventoRepository {
  listar(): Promise<Evento[]>;
  buscarPorId(id: string): Promise<Evento | null>;
  crear(datos: NuevoEvento): Promise<Evento>;
  listarZonas(eventoId: string): Promise<Zona[]>;
  buscarZona(zonaId: string): Promise<Zona | null>;
  crearZona(datos: NuevaZona): Promise<Zona>;
}
