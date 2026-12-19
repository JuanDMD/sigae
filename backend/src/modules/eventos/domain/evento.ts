export interface Evento {
  id: string;
  nombre: string;
  descripcion: string | null;
  lugar: string;
  fechaInicio: Date;
  fechaFin: Date;
  aforo: number;
}

export interface Zona {
  id: string;
  eventoId: string;
  nombre: string;
  descripcion: string | null;
  /** null = sin límite de aforo. */
  aforo: number | null;
  /** Personas dentro de la zona en este momento (calculado desde la bitácora). */
  ocupacion: number;
}

export type NuevoEvento = Omit<Evento, 'id'>;
export type NuevaZona = Omit<Zona, 'id' | 'ocupacion'>;

/** Regla de negocio: un evento solo admite ingresos entre su fecha de inicio y de fin. */
export function eventoVigente(evento: Pick<Evento, 'fechaInicio' | 'fechaFin'>, ahora: Date): boolean {
  return ahora >= evento.fechaInicio && ahora <= evento.fechaFin;
}
