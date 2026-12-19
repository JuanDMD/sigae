import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout({ children }: { children: ReactNode }) {
  const { usuario, cerrarSesion } = useAuth();
  return (
    <div className="app">
      <header className="barra">
        <strong className="marca">SIGAE</strong>
        <nav>
          <NavLink to="/" end>Eventos</NavLink>
          <NavLink to="/usuarios">Usuarios</NavLink>
        </nav>
        <div className="barra-usuario">
          <span>{usuario?.nombre}</span>
          <button className="secundario" onClick={cerrarSesion}>Salir</button>
        </div>
      </header>
      <main className="contenido">{children}</main>
    </div>
  );
}
