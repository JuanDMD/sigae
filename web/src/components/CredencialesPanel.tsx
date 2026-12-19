import { useEffect, useState, type FormEvent } from 'react';
import { api } from '../services/api';
import type { Credencial, TipoCredencial, Usuario, Zona } from '../services/types';
import Mensaje, { textoError } from './Mensaje';

interface Props {
  eventoId: string;
  zonas: Zona[];
}

export default function CredencialesPanel({ eventoId, zonas }: Props) {
  const [credenciales, setCredenciales] = useState<Credencial[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [usuarioId, setUsuarioId] = useState('');
  const [tipo, setTipo] = useState<TipoCredencial>('BOLETA');
  const [categoria, setCategoria] = useState('General');
  const [zonaIds, setZonaIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const cargar = () =>
    api.listarCredenciales(eventoId).then(setCredenciales).catch((e) => setError(textoError(e)));

  useEffect(() => {
    void cargar();
    api.listarUsuarios().then((us) => setUsuarios(us.filter((u) => u.rol === 'ASISTENTE'))).catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventoId]);

  const alternarZona = (id: string) =>
    setZonaIds((actual) => (actual.includes(id) ? actual.filter((z) => z !== id) : [...actual, id]));

  async function emitir(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api.emitirCredencial({ eventoId, usuarioId, tipo, categoria, zonaIds });
      setUsuarioId('');
      setZonaIds([]);
      await cargar();
    } catch (err) {
      setError(textoError(err));
    }
  }

  async function revocar(id: string) {
    if (!confirm('¿Revocar esta credencial? El titular ya no podrá ingresar.')) return;
    try {
      await api.revocarCredencial(id);
      await cargar();
    } catch (err) {
      setError(textoError(err));
    }
  }

  return (
    <section className="tarjeta">
      <h3>Credenciales (boletas y carnets)</h3>
      <table>
        <thead>
          <tr><th>Titular</th><th>Tipo</th><th>Zonas</th><th>Estado</th><th /></tr>
        </thead>
        <tbody>
          {credenciales.map((c) => (
            <tr key={c.id}>
              <td>{c.titular.nombre}<br /><small className="tenue">{c.titular.documento}</small></td>
              <td>{c.tipo === 'BOLETA' ? 'Boleta' : 'Carnet staff'} · {c.categoria}</td>
              <td>{c.zonas.map((z) => z.nombre).join(', ')}</td>
              <td><span className={`etiqueta ${c.estado === 'ACTIVA' ? 'ok' : 'mal'}`}>{c.estado}</span></td>
              <td>
                {c.estado === 'ACTIVA' && (
                  <button className="secundario" onClick={() => revocar(c.id)}>Revocar</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <form onSubmit={emitir}>
        <h4>Emitir credencial</h4>
        <label>
          Titular
          <select value={usuarioId} onChange={(e) => setUsuarioId(e.target.value)} required>
            <option value="">Seleccione…</option>
            {usuarios.map((u) => (
              <option key={u.id} value={u.id}>{u.nombre} ({u.email})</option>
            ))}
          </select>
        </label>
        <div className="fila">
          <label>
            Tipo
            <select value={tipo} onChange={(e) => setTipo(e.target.value as TipoCredencial)}>
              <option value="BOLETA">Boleta</option>
              <option value="CARNET_STAFF">Carnet de personal</option>
            </select>
          </label>
          <label>Categoría<input value={categoria} onChange={(e) => setCategoria(e.target.value)} required /></label>
        </div>
        <fieldset>
          <legend>Zonas permitidas</legend>
          {zonas.map((z) => (
            <label key={z.id} className="check">
              <input type="checkbox" checked={zonaIds.includes(z.id)} onChange={() => alternarZona(z.id)} />
              {z.nombre}
            </label>
          ))}
        </fieldset>
        <Mensaje error={error} />
        <button disabled={zonaIds.length === 0}>Emitir</button>
      </form>
    </section>
  );
}
