import { useState } from 'react';
import LoginPage from './pages/LoginPage';
import PuestoControlPage from './pages/PuestoControlPage';
import { api, type UsuarioSesion } from './services/api';

export default function App() {
  const [usuario, setUsuario] = useState<UsuarioSesion | null>(null);

  if (!usuario) return <LoginPage onIngreso={setUsuario} />;

  return (
    <PuestoControlPage
      usuario={usuario}
      onSalir={() => {
        api.cerrarSesion();
        setUsuario(null);
      }}
    />
  );
}
