import { MotivoAcceso, TipoMovimiento } from './politica-acceso';

export type ResultadoAcceso = 'PERMITIDO' | 'DENEGADO';

/** Entrada de la bitácora de auditoría. */
export interface NuevoRegistroAcceso {
  eventoId: string;
  zonaId: string;
  credencialId: string | null;
  operadorId: string;
  tipo: TipoMovimiento;
  resultado: ResultadoAcceso;
  motivo: MotivoAcceso;
  puntoControl: string | null;
}

export interface RegistroAcceso extends NuevoRegistroAcceso {
  id: string;
  fecha: Date;
}

/** Proyección de lectura de la bitácora para los clientes. */
export interface RegistroAccesoVista {
  id: string;
  fecha: Date;
  tipo: TipoMovimiento;
  resultado: ResultadoAcceso;
  motivo: MotivoAcceso;
  zona: string;
  titular: string | null;
  categoria: string | null;
  operador: string;
  puntoControl: string | null;
}
