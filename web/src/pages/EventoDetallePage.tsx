import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import BitacoraPanel from '../components/BitacoraPanel';
import CredencialesPanel from '../components/CredencialesPanel';
import Mensaje, { formatoFecha, textoError } from '../components/Mensaje';
import ResumenAccesos from '../components/ResumenAccesos';
import ZonasPanel from '../components/ZonasPanel';
import { useBitacora } from '../hooks/useBitacora';
import { api } from '../services/api';
import type { Evento, Zona } from '../services/types';

/** La API entrega como máximo 500 registros por consulta. */
const LIMITE_BITACORA = 500;

export default function EventoDetallePage() {
  const { id = '' } = useParams();
  const [evento, setEvento] = useState<(Evento & { zonas: Zona[] }) | null>(null);
  const [error, setError] = useState<string | null>(null);

  const recargar = useCallback(() => {
    api.obtenerEvento(id).then(setEvento).catch((e) => setError(textoError(e)));
  }, [id]);

  useEffect(recargar, [recargar]);

  // Una sola consulta cada 5 s alimenta el resumen y la tabla de la bitácora.
  const registros = useBitacora(id, LIMITE_BITACORA, recargar);

  if (error) return <Mensaje error={error} />;
  if (!evento) return <p>Cargando…</p>;

  return (
    <>
      <Link to="/">← Eventos</Link>
      <h2>{evento.nombre}</h2>
      <p className="tenue">
        {evento.lugar} · {formatoFecha(evento.fechaInicio)} → {formatoFecha(evento.fechaFin)} · Aforo {evento.aforo}
      </p>
      <ResumenAccesos registros={registros} limite={LIMITE_BITACORA} />
      <div className="grid-2">
        <ZonasPanel eventoId={evento.id} zonas={evento.zonas} onCambio={recargar} />
        <CredencialesPanel eventoId={evento.id} zonas={evento.zonas} />
      </div>
      <BitacoraPanel registros={registros} />
    </>
  );
}
