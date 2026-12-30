import type { RegistroAcceso } from '../services/types';
import { formatoFecha } from './Mensaje';

interface Props {
  /** Registros ya consultados (el más reciente primero). */
  registros: RegistroAcceso[];
  /** Cuántos mostrar en la tabla. */
  maximo?: number;
}

/** Bitácora de auditoría. La consulta cada 5 segundos la hace el hook useBitacora. */
export default function BitacoraPanel({ registros, maximo = 30 }: Props) {
  const visibles = registros.slice(0, maximo);

  return (
    <section className="tarjeta">
      <h3>Bitácora de accesos <small className="tenue">(se actualiza cada 5 s)</small></h3>
      {visibles.length === 0 && <p className="tenue">Sin movimientos todavía.</p>}
      <table>
        <thead>
          <tr><th>Fecha</th><th>Zona</th><th>Movimiento</th><th>Titular</th><th>Resultado</th><th>Operador</th></tr>
        </thead>
        <tbody>
          {visibles.map((r) => (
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
