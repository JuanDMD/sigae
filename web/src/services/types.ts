// Contratos de datos de la API REST de SIGAE (ver docs/api.md).
export type Rol = 'ADMIN' | 'OPERADOR' | 'ASISTENTE';
export type TipoCredencial = 'BOLETA' | 'CARNET_STAFF';

export interface UsuarioSesion {
  id: string;
  nombre: string;
  email: string;
  rol: Rol;
}

export interface Usuario extends UsuarioSesion {
  documento: string | null;
  activo: boolean;
  creadoEn: string;
}

export interface Evento {
  id: string;
  nombre: string;
  descripcion: string | null;
  lugar: string;
  fechaInicio: string;
  fechaFin: string;
  aforo: number;
}

export interface Zona {
  id: string;
  eventoId: string;
  nombre: string;
  descripcion: string | null;
  aforo: number | null;
  ocupacion: number;
}

export interface Credencial {
  id: string;
  tipo: TipoCredencial;
  categoria: string;
  estado: 'ACTIVA' | 'REVOCADA';
  emitidaEn: string;
  titular: { id: string; nombre: string; documento: string | null; email: string };
  evento: { id: string; nombre: string; lugar: string; fechaInicio: string; fechaFin: string };
  zonas: { id: string; nombre: string }[];
}

export interface RegistroAcceso {
  id: string;
  fecha: string;
  tipo: 'ENTRADA' | 'SALIDA';
  resultado: 'PERMITIDO' | 'DENEGADO';
  motivo: string;
  mensaje: string;
  zona: string;
  titular: string | null;
  categoria: string | null;
  operador: string;
  puntoControl: string | null;
}
