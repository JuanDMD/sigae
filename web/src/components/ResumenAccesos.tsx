import { resumirAccesos } from '../services/resumen';
import type { RegistroAcceso } from '../services/types';

interface Props {
  registros: RegistroAcceso[];
  /** Máximo de registros que se consultan; si se alcanza, el resumen es de los más recientes. */
  limite: number;
}

/** Tarjeta con las estadísticas de accesos del evento (permitidos, denegados y motivos). */
export default function ResumenAccesos({ registros, limite }: Props) {
  const r = resumirAccesos(registros);

  return (
    <section className="tarjeta">
      <h3>Resumen de accesos</h3>
      {r.total === 0 ? (
        <p className="tenue">Todavía no hay movimientos para resumir.</p>
      ) : (
        <>
          <div className="kpis">
            <div className="kpi"><strong>{r.total}</strong><span>Intentos</span></div>
            <div className="kpi ok"><strong>{r.permitidos}</strong><span>Permitidos</span></div>
            <div className="kpi mal"><strong>{r.denegados}</strong><span>Denegados ({r.denegadosPct} %)</span></div>
            <div className="kpi"><strong>{r.entradas}</strong><span>Entradas</span></div>
            <div className="kpi"><strong>{r.salidas}</strong><span>Salidas</span></div>
          </div>

          <div className="grid-resumen">
            <div>
              <h4>Motivos de denegación</h4>
              {r.motivos.length === 0 ? (
                <p className="tenue">Ningún acceso denegado.</p>
              ) : (
                <ul className="lista">
                  {r.motivos.map((m) => (
                    <li key={m.motivo}>
                      <span>{m.mensaje} <strong>× {m.cantidad}</strong></span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div>
              <h4>Por zona</h4>
              <table>
                <thead>
                  <tr><th>Zona</th><th>Permitidos</th><th>Denegados</th></tr>
                </thead>
                <tbody>
                  {r.zonas.map((z) => (
                    <tr key={z.zona}>
                      <td>{z.zona}</td>
                      <td>{z.permitidos}</td>
                      <td className={z.denegados > 0 ? 'texto-error' : ''}>{z.denegados}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {r.total >= limite && (
            <p className="tenue">Se muestran los últimos {limite} movimientos del evento.</p>
          )}
        </>
      )}
    </section>
  );
}
