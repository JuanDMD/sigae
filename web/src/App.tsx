import type { ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { useAuth } from './context/AuthContext';
import EventoDetallePage from './pages/EventoDetallePage';
import EventosPage from './pages/EventosPage';
import LoginPage from './pages/LoginPage';
import UsuariosPage from './pages/UsuariosPage';

function RutaProtegida({ children }: { children: ReactNode }) {
  const { usuario, cargando } = useAuth();
  if (cargando) return <p className="centrado">Cargando…</p>;
  return usuario ? <Layout>{children}</Layout> : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<RutaProtegida><EventosPage /></RutaProtegida>} />
      <Route path="/eventos/:id" element={<RutaProtegida><EventoDetallePage /></RutaProtegida>} />
      <Route path="/usuarios" element={<RutaProtegida><UsuariosPage /></RutaProtegida>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
