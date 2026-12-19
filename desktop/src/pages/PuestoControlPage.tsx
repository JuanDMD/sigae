import { useEffect, useRef, useState, type FormEvent } from 'react';
import EscanerCamara from '../components/EscanerCamara';
import {
  api,
  type Evento,
  type ResultadoValidacion,
  type TipoMovimiento,
  type UsuarioSesion,
  type Zona,
} from '../services/api';

interface Props {
  usuario: UsuarioSesion;
  onSalir: () => void;
}

export default function PuestoControlPage({ usuario, onSalir }: Props) {
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [eventoId, setEventoId] = useState('');
  const [zonas, setZonas] = useState<Zona[]>([]);
  const [zonaId, setZonaId] = useState('');
  const [puntoControl, setPuntoControl] = useState('Puerta 1');
  const [tipo, setTipo] = useState<TipoMovimiento>('ENTRADA');
  const [camara, setCamara] = useState(false);
  const [codigo, setCodigo] = useState('');
  const [resultado, setResultado] = useState<ResultadoValidacion | null>(null);
  const [historial, setHistorial] = useState<ResultadoValidacion[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [procesando, setProcesando] = useState(false);
  const entrada = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api.eventos().then(setEventos).catch((e: Error) => setError(e.message));
  }, []);

  useEffect(() => {
    setZonaId('');
    setZonas([]);
    if (eventoId) api.zonas(eventoId).then(setZonas).catch((e: Error) => setError(e.message));
  }, [eventoId]);

  async function validar(token: string) {
    if (!zonaId || !token.trim() || procesando) return;
    setProcesando(true);
    setError(null);
    try {
      const r = await api.validar({ token: token.trim(), zonaId, tipo, puntoControl });
      setResultado(r);
      setHistorial((h) => [r, ...h].slice(0, 15));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al validar');
    } finally {
      setProcesando(false);
      setCodigo('');
      entrada.current?.focus();
    }
  }

  // Los lectores USB de QR "escriben" el código y presionan Enter.
  function enviarCodigo(e: FormEvent) {
    e.preventDefault();
    void validar(codigo);
  }

  const zonaActual = zonas.find((z) => z.id === zonaId);

  return (
    <div className="puesto">
      <header className="cabecera">
        <strong>SIGAE · Puesto de control</strong>
        <span className="tenue">{usuario.nombre} ({usuario.rol})</span>
        <button className="secundario" onClick={onSalir}>Cerrar sesión</button>
      </header>

      <aside className="configuracion panel">
        <h2>Configuración</h2>
        <label>
          Evento
          <select value={eventoId} onChange={(e) => setEventoId(e.target.value)}>
            <option value="">Seleccione…</option>
            {eventos.map((ev) => <option key={ev.id} value={ev.id}>{ev.nombre}</option>)}
          </select>
        </label>
        <label>
          Zona / puerta
          <select value={zonaId} onChange={(e) => setZonaId(e.target.value)} disabled={!eventoId}>
            <option value="">Seleccione…</option>
            {zonas.map((z) => <option key={z.id} value={z.id}>{z.nombre}</option>)}
          </select>
        </label>
        <label>Punto de control<input value={puntoControl} onChange={(e) => setPuntoControl(e.target.value)} /></label>

        <div className="interruptor">
          {(['ENTRADA', 'SALIDA'] as const).map((t) => (
            <button key={t} type="button" className={tipo === t ? 'activo' : 'secundario'} onClick={() => setTipo(t)}>
              {t === 'ENTRADA' ? 'Entrada' : 'Salida'}
            </button>
          ))}
        </div>

        {zonaActual && (
          <p className="tenue">
            Ocupación al cargar: {zonaActual.ocupacion} / {zonaActual.aforo ?? '∞'}
          </p>
        )}
      </aside>

      <main className="lectura panel">
        {!zonaId ? (
          <p className="tenue">Seleccione el evento y la zona para empezar a validar.</p>
        ) : (
          <>
            <form onSubmit={enviarCodigo} className="fila">
              <input
                ref={entrada}
                autoFocus
                placeholder="Escanee con el lector USB o pegue el código del QR"
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
              />
              <button disabled={procesando}>Validar</button>
              <button type="button" className="secundario" onClick={() => setCamara((c) => !c)}>
                {camara ? 'Apagar cámara' : 'Usar cámara'}
              </button>
            </form>
            {camara && <EscanerCamara onLectura={(texto) => void validar(texto)} />}
            {error && <p className="error">{error}</p>}

            {resultado && (
              <div className={`resultado ${resultado.permitido ? 'permitido' : 'denegado'}`}>
                <div className="resultado-titulo">{resultado.permitido ? '✔ ' : '✖ '}{resultado.mensaje}</div>
                {resultado.titular && (
                  <div className="resultado-detalle">
                    {resultado.titular.nombre} · Doc. {resultado.titular.documento ?? '—'} ·{' '}
                    {resultado.titular.tipo === 'BOLETA' ? 'Boleta' : 'Carnet staff'} {resultado.titular.categoria}
                  </div>
                )}
                <div className="resultado-detalle">{resultado.tipo} · Zona {resultado.zona}</div>
              </div>
            )}
          </>
        )}
      </main>

      <aside className="historial panel">
        <h2>Últimas lecturas</h2>
        <ul>
          {historial.map((h, i) => (
            <li key={`${h.fecha}-${i}`} className={h.permitido ? 'ok' : 'mal'}>
              <strong>{h.titular?.nombre ?? 'Desconocido'}</strong>
              <span>{new Date(h.fecha).toLocaleTimeString('es-CO')} · {h.tipo} · {h.mensaje}</span>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
