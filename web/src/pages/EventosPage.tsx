import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import Mensaje, { formatoFecha, textoError } from '../components/Mensaje';
import { api } from '../services/api';
import type { Evento } from '../services/types';

const formularioVacio = { nombre: '', lugar: '', descripcion: '', fechaInicio: '', fechaFin: '', aforo: 100 };

export default function EventosPage() {
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [form, setForm] = useState(formularioVacio);
  const [error, setError] = useState<string | null>(null);

  const cargar = () => api.listarEventos().then(setEventos).catch((e) => setError(textoError(e)));
  useEffect(() => {
    void cargar();
  }, []);

  async function crear(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api.crearEvento({
        ...form,
        descripcion: form.descripcion || undefined,
        fechaInicio: new Date(form.fechaInicio).toISOString(),
        fechaFin: new Date(form.fechaFin).toISOString(),
        aforo: Number(form.aforo),
      });
      setForm(formularioVacio);
      await cargar();
    } catch (err) {
      setError(textoError(err));
    }
  }

  return (
    <>
      <h2>Eventos</h2>
      <div className="grid-2">
        <section className="tarjeta">
          <h3>Eventos registrados</h3>
          {eventos.length === 0 && <p className="tenue">Aún no hay eventos.</p>}
          <ul className="lista">
            {eventos.map((ev) => (
              <li key={ev.id}>
                <Link to={`/eventos/${ev.id}`}><strong>{ev.nombre}</strong></Link>
                <span className="tenue">
                  {ev.lugar} · {formatoFecha(ev.fechaInicio)} → {formatoFecha(ev.fechaFin)} · Aforo {ev.aforo}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <form className="tarjeta" onSubmit={crear}>
          <h3>Nuevo evento</h3>
          <label>Nombre<input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} required /></label>
          <label>Lugar<input value={form.lugar} onChange={(e) => setForm({ ...form, lugar: e.target.value })} required /></label>
          <label>Descripción<textarea value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} /></label>
          <div className="fila">
            <label>Inicio<input type="datetime-local" value={form.fechaInicio} onChange={(e) => setForm({ ...form, fechaInicio: e.target.value })} required /></label>
            <label>Fin<input type="datetime-local" value={form.fechaFin} onChange={(e) => setForm({ ...form, fechaFin: e.target.value })} required /></label>
          </div>
          <label>Aforo<input type="number" min={1} value={form.aforo} onChange={(e) => setForm({ ...form, aforo: Number(e.target.value) })} required /></label>
          <Mensaje error={error} />
          <button>Crear evento</button>
        </form>
      </div>
    </>
  );
}
