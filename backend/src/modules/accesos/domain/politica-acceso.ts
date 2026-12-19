/**
 * NÚCLEO DEL DOMINIO DE SIGAE.
 * Regla de negocio pura que decide si una credencial puede entrar o salir de una zona.
 * No depende de NestJS, HTTP ni PostgreSQL: se prueba con pruebas unitarias simples
 * (ver politica-acceso.test.ts) y es el ejemplo central de la arquitectura hexagonal.
 */

export const TIPOS_MOVIMIENTO = ['ENTRADA', 'SALIDA'] as const;
export type TipoMovimiento = (typeof TIPOS_MOVIMIENTO)[number];

export type MotivoAcceso =
  | 'ACCESO_CONCEDIDO'
  | 'SALIDA_REGISTRADA'
  | 'QR_INVALIDO'
  | 'CREDENCIAL_NO_EXISTE'
  | 'CREDENCIAL_REVOCADA'
  | 'EVENTO_DIFERENTE'
  | 'ZONA_NO_AUTORIZADA'
  | 'EVENTO_NO_VIGENTE'
  | 'ANTI_PASSBACK'
  | 'SIN_ENTRADA_PREVIA'
  | 'AFORO_COMPLETO';

export const MENSAJES_ACCESO: Record<MotivoAcceso, string> = {
  ACCESO_CONCEDIDO: 'Acceso concedido',
  SALIDA_REGISTRADA: 'Salida registrada',
  QR_INVALIDO: 'QR inválido o vencido. Pida al asistente que actualice su código',
  CREDENCIAL_NO_EXISTE: 'La credencial no existe',
  CREDENCIAL_REVOCADA: 'La credencial fue revocada',
  EVENTO_DIFERENTE: 'La credencial pertenece a otro evento',
  ZONA_NO_AUTORIZADA: 'La credencial no tiene permiso para esta zona',
  EVENTO_NO_VIGENTE: 'El evento no está en curso',
  ANTI_PASSBACK: 'La credencial ya registra una entrada en esta zona',
  SIN_ENTRADA_PREVIA: 'No hay una entrada previa registrada en esta zona',
  AFORO_COMPLETO: 'La zona alcanzó su aforo máximo',
};

export interface ContextoAcceso {
  tipo: TipoMovimiento;
  credencial: { eventoId: string; estado: 'ACTIVA' | 'REVOCADA'; zonaIds: string[] } | null;
  zona: { id: string; eventoId: string; aforo: number | null };
  evento: { fechaInicio: Date; fechaFin: Date };
  /** Último movimiento PERMITIDO de esta credencial en esta zona (null si nunca ha pasado). */
  ultimoMovimiento: TipoMovimiento | null;
  /** Personas dentro de la zona en este momento. */
  ocupacionActual: number;
  ahora: Date;
}

export interface DecisionAcceso {
  permitido: boolean;
  motivo: MotivoAcceso;
}

const permitir = (motivo: MotivoAcceso): DecisionAcceso => ({ permitido: true, motivo });
const denegar = (motivo: MotivoAcceso): DecisionAcceso => ({ permitido: false, motivo });

export class PoliticaAcceso {
  static evaluar(c: ContextoAcceso): DecisionAcceso {
    if (!c.credencial) return denegar('CREDENCIAL_NO_EXISTE');
    if (c.credencial.estado !== 'ACTIVA') return denegar('CREDENCIAL_REVOCADA');
    if (c.credencial.eventoId !== c.zona.eventoId) return denegar('EVENTO_DIFERENTE');
    if (!c.credencial.zonaIds.includes(c.zona.id)) return denegar('ZONA_NO_AUTORIZADA');

    if (c.tipo === 'SALIDA') {
      return c.ultimoMovimiento === 'ENTRADA'
        ? permitir('SALIDA_REGISTRADA')
        : denegar('SIN_ENTRADA_PREVIA');
    }

    if (c.ahora < c.evento.fechaInicio || c.ahora > c.evento.fechaFin) {
      return denegar('EVENTO_NO_VIGENTE');
    }
    // Anti-passback: no se puede volver a entrar sin haber registrado la salida
    // (evita que una misma credencial "preste" el acceso a otra persona).
    if (c.ultimoMovimiento === 'ENTRADA') return denegar('ANTI_PASSBACK');
    if (c.zona.aforo !== null && c.ocupacionActual >= c.zona.aforo) return denegar('AFORO_COMPLETO');

    return permitir('ACCESO_CONCEDIDO');
  }
}
