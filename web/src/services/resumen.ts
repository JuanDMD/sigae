import type { RegistroAcceso } from './types';

export interface Resumen {
  total: number;
  permitidos: number;
  denegados: number;
  /** Porcentaje (0-100) de intentos denegados sobre el total. */
  denegadosPct: number;
  entradas: number;
  salidas: number;
  /** Motivos de denegación, del más frecuente al menos frecuente. */
  motivos: { motivo: string; mensaje: string; cantidad: number }[];
  /** Movimiento por zona, de la más activa a la menos activa. */
  zonas: { zona: string; permitidos: number; denegados: number }[];
}

/**
 * Función pura: calcula las estadísticas del evento a partir de los registros de la bitácora.
 * No consulta la red ni el estado de React, por eso es fácil de probar y de explicar.
 */
export function resumirAccesos(registros: RegistroAcceso[]): Resumen {
  let permitidos = 0;
  let entradas = 0;
  let salidas = 0;
  const motivos = new Map<string, { mensaje: string; cantidad: number }>();
  const zonas = new Map<string, { permitidos: number; denegados: number }>();

  for (const r of registros) {
    const zona = zonas.get(r.zona) ?? { permitidos: 0, denegados: 0 };
    if (r.resultado === 'PERMITIDO') {
      permitidos++;
      zona.permitidos++;
      if (r.tipo === 'ENTRADA') entradas++;
      else salidas++;
    } else {
      zona.denegados++;
      const m = motivos.get(r.motivo) ?? { mensaje: r.mensaje, cantidad: 0 };
      m.cantidad++;
      motivos.set(r.motivo, m);
    }
    zonas.set(r.zona, zona);
  }

  const total = registros.length;
  const denegados = total - permitidos;
  return {
    total,
    permitidos,
    denegados,
    denegadosPct: total === 0 ? 0 : Math.round((denegados / total) * 100),
    entradas,
    salidas,
    motivos: [...motivos.entries()]
      .map(([motivo, m]) => ({ motivo, mensaje: m.mensaje, cantidad: m.cantidad }))
      .sort((a, b) => b.cantidad - a.cantidad),
    zonas: [...zonas.entries()]
      .map(([zona, z]) => ({ zona, ...z }))
      .sort((a, b) => b.permitidos + b.denegados - (a.permitidos + a.denegados)),
  };
}
