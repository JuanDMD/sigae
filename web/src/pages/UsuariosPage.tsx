import { useEffect, useState, type FormEvent } from 'react';
import Mensaje, { textoError } from '../components/Mensaje';
import { api } from '../services/api';
import type { Rol, Usuario } from '../services/types';

const vacio = { nombre: '', email: '', documento: '', password: '', rol: 'ASISTENTE' as Rol };

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [form, setForm] = useState(vacio);
  const [error, setError] = useState<string | null>(null);

  const cargar = () => api.listarUsuarios().then(setUsuarios).catch((e) => setError(textoError(e)));
  useEffect(() => {
    void cargar();
  }, []);

  async function crear(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api.crearUsuario({ ...form, documento: form.documento || undefined });
      setForm(vacio);
      await cargar();
    } catch (err) {
      setError(textoError(err));
    }
  }

  return (
    <>
      <h2>Usuarios</h2>
      <div className="grid-2">
        <section className="tarjeta">
          <table>
            <thead>
              <tr><th>Nombre</th><th>Correo</th><th>Documento</th><th>Rol</th></tr>
            </thead>
            <tbody>
              {usuarios.map((u) => (
                <tr key={u.id}>
                  <td>{u.nombre}</td>
                  <td>{u.email}</td>
                  <td>{u.documento ?? '—'}</td>
                  <td><span className="etiqueta">{u.rol}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <form className="tarjeta" onSubmit={crear}>
          <h3>Nuevo usuario</h3>
          <label>Nombre<input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} required /></label>
          <label>Correo<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
          <label>Documento<input value={form.documento} onChange={(e) => setForm({ ...form, documento: e.target.value })} /></label>
          <label>Contraseña<input type="password" minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></label>
          <label>
            Rol
            <select value={form.rol} onChange={(e) => setForm({ ...form, rol: e.target.value as Rol })}>
              <option value="ASISTENTE">Asistente</option>
              <option value="OPERADOR">Operador de puerta</option>
              <option value="ADMIN">Administrador</option>
            </select>
          </label>
          <Mensaje error={error} />
          <button>Crear usuario</button>
        </form>
      </div>
    </>
  );
}
