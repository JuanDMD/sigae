import { useEffect, useRef, useState } from 'react';
import { api } from '../services/api';
import type { RegistroAcceso } from '../services/types';

const INTERVALO_MS = 5000;

/**
 * Consulta la bitácora de un evento cada 5 segundos y devuelve los últimos `limite` registros
 * (el más reciente primero). Avisa con `onNuevos` cuando llega un movimiento nuevo, para que
 * la página pueda refrescar la ocupación de las zonas.
 */
export function useBitacora(eventoId: string, limite: number, onNuevos: () => void): RegistroAcceso[] {
  const [registros, setRegistros] = useState<RegistroAcceso[]>([]);
  const ultimoId = useRef<string | null>(null);
  const alNuevos = useRef(onNuevos);
  alNuevos.current = onNuevos;

  useEffect(() => {
    let activo = true;
    ultimoId.current = null;

    const consultar = () =>
      api
        .bitacora(eventoId, limite)
        .then((datos) => {
          if (!activo) return;
          setRegistros(datos);
          const nuevoUltimo = datos[0]?.id ?? null;
          if (ultimoId.current !== null && nuevoUltimo !== ultimoId.current) alNuevos.current();
          ultimoId.current = nuevoUltimo;
        })
        .catch(() => undefined);

    void consultar();
    const intervalo = setInterval(consultar, INTERVALO_MS);
    return () => {
      activo = false;
      clearInterval(intervalo);
    };
  }, [eventoId, limite]);

  return registros;
}
