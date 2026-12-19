import { useState, type FormEvent } from 'react';
import { api, config, type UsuarioSesion } from '../services/api';

export default function LoginPage({ onIngreso }: { onIngreso: (u: UsuarioSesion) => void }) {
  const [servidor, setServidor] = useState(config.obtenerServidor());
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setEnviando(true);
    try {
      config.guardarServidor(servidor);
      onIngreso(await api.login(email, password));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error inesperado');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="login">
      <form className="panel" onSubmit={enviar}>
        <h1>SIGAE</h1>
        <p className="tenue">Puesto de control de accesos</p>
        <label>Correo<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus /></label>
        <label>Contraseña<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
        <details>
          <summary>Servidor</summary>
          <label>URL de la API<input value={servidor} onChange={(e) => setServidor(e.target.value)} required /></label>
        </details>
        {error && <p className="error">{error}</p>}
        <button disabled={enviando}>{enviando ? 'Ingresando…' : 'Ingresar'}</button>
      </form>
    </div>
  );
}
