import { useEffect, useRef, useState } from 'react';
import { api } from '../services/api';
import type { RegistroAcceso } from '../services/types';
import { formatoFecha } from './Mensaje';

interface Props {
  eventoId: string;
  /** Se llama cuando llegan accesos nuevos (para refrescar la ocupación de las zonas). */
  onNuevosRegistros: () => void;
}

/** Bitácora de auditoría en tiempo casi real (consulta la API cada 5 segundos). */
export default function BitacoraPanel({ eventoId, onNuevosRegistros }: Props) {
  const [registros, setRegistros] = useState<RegistroAcceso[]>([]);
  const ultimoId = useRef<string | null>(null);

  useEffect(() => {
    let activo = true;
    const consultar = () =>
      api
        .bitacora(eventoId, 30)
        .then((datos) => {
          if (!activo) return;
          setRegistros(datos);
          const nuevoUltimo = datos[0]?.id ?? null;
          if (ultimoId.current !== null && nuevoUltimo !== ultimoId.current) onNuevosRegistros();
          ultimoId.current = nuevoUltimo;
        })
        .catch(() => undefined);
    void consultar();
    const intervalo = setInterval(consultar, 5000);
    return () => {
      activo = false;
      clearInterval(intervalo);
    };
  }, [eventoId, onNuevosRegistros]);

  return (
    <section className="tarjeta">
      <h3>Bitácora de accesos <small className="tenue">(se actualiza cada 5 s)</small></h3>
      {registros.length === 0 && <p className="tenue">Sin movimientos todavía.</p>}
      <table>
        <thead>
          <tr><th>Fecha</th><th>Zona</th><th>Movimiento</th><th>Titular</th><th>Resultado</th><th>Operador</th></tr>
        </thead>
        <tbody>
          {registros.map((r) => (
            <tr key={r.id}>
              <td>{formatoFecha(r.fecha)}</td>
              <td>{r.zona}</td>
              <td>{r.tipo}</td>
              <td>{r.titular ?? '—'}</td>
              <td>
                <span className={`etiqueta ${r.resultado === 'PERMITIDO' ? 'ok' : 'mal'}`} title={r.mensaje}>
                  {r.resultado}
                </span>{' '}
                <small className="tenue">{r.mensaje}</small>
              </td>
              <td>{r.operador}{r.puntoControl ? ` · ${r.puntoControl}` : ''}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
