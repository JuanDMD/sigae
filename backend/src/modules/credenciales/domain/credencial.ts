export const TIPOS_CREDENCIAL = ['BOLETA', 'CARNET_STAFF'] as const;
export type TipoCredencial = (typeof TIPOS_CREDENCIAL)[number];
export type EstadoCredencial = 'ACTIVA' | 'REVOCADA';

/** Credencial: boleta de un asistente o carnet digital de un miembro del personal. */
export interface Credencial {
  id: string;
  eventoId: string;
  usuarioId: string;
  tipo: TipoCredencial;
  categoria: string;
  estado: EstadoCredencial;
  emitidaEn: Date;
  /** Zonas a las que la credencial permite ingresar. */
  zonaIds: string[];
}

export type NuevaCredencial = Pick<Credencial, 'eventoId' | 'usuarioId' | 'tipo' | 'categoria' | 'zonaIds'>;

/** Proyección de lectura con los datos que muestran los clientes (carnet, listados). */
export interface CredencialVista {
  id: string;
  tipo: TipoCredencial;
  categoria: string;
  estado: EstadoCredencial;
  emitidaEn: Date;
  titular: { id: string; nombre: string; documento: string | null; email: string };
  evento: { id: string; nombre: string; lugar: string; fechaInicio: Date; fechaFin: Date };
  zonas: { id: string; nombre: string }[];
}
