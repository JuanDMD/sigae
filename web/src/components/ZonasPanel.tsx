import { useState, type FormEvent } from 'react';
import { api } from '../services/api';
import type { Zona } from '../services/types';
import Mensaje, { textoError } from './Mensaje';

interface Props {
  eventoId: string;
  zonas: Zona[];
  onCambio: () => void;
}

export default function ZonasPanel({ eventoId, zonas, onCambio }: Props) {
  const [nombre, setNombre] = useState('');
  const [aforo, setAforo] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function crear(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api.crearZona(eventoId, { nombre, aforo: aforo ? Number(aforo) : undefined });
      setNombre('');
      setAforo('');
      onCambio();
    } catch (err) {
      setError(textoError(err));
    }
  }

  return (
    <section className="tarjeta">
      <h3>Zonas y ocupación</h3>
      <table>
        <thead>
          <tr><th>Zona</th><th>Dentro</th><th>Aforo</th></tr>
        </thead>
        <tbody>
          {zonas.map((z) => {
            const lleno = z.aforo !== null && z.ocupacion >= z.aforo;
            return (
              <tr key={z.id}>
                <td>{z.nombre}</td>
                <td className={lleno ? 'texto-error' : ''}>{z.ocupacion}</td>
                <td>{z.aforo ?? '∞'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <form className="fila" onSubmit={crear}>
        <input placeholder="Nueva zona" value={nombre} onChange={(e) => setNombre(e.target.value)} required />
        <input placeholder="Aforo" type="number" min={1} value={aforo} onChange={(e) => setAforo(e.target.value)} />
        <button>Agregar</button>
      </form>
      <Mensaje error={error} />
    </section>
  );
}
