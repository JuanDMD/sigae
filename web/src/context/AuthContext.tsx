import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, sesion } from '../services/api';
import type { UsuarioSesion } from '../services/types';

interface ContextoAuth {
  usuario: UsuarioSesion | null;
  cargando: boolean;
  iniciarSesion: (email: string, password: string) => Promise<void>;
  cerrarSesion: () => void;
}

const AuthContext = createContext<ContextoAuth | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<UsuarioSesion | null>(null);
  const [cargando, setCargando] = useState(true);

  // Al abrir la página, recupera la sesión guardada si el token sigue vigente.
  useEffect(() => {
    if (!sesion.obtenerToken()) {
      setCargando(false);
      return;
    }
    api
      .perfil()
      .then(setUsuario)
      .catch(() => sesion.cerrar())
      .finally(() => setCargando(false));
  }, []);

  async function iniciarSesion(email: string, password: string) {
    const { accessToken, usuario: u } = await api.login(email, password);
    if (u.rol !== 'ADMIN') {
      throw new Error('El panel web es solo para administradores. Use la app de escritorio o la móvil.');
    }
    sesion.guardarToken(accessToken);
    setUsuario(u);
  }

  function cerrarSesion() {
    sesion.cerrar();
    setUsuario(null);
  }

  return (
    <AuthContext.Provider value={{ usuario, cargando, iniciarSesion, cerrarSesion }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): ContextoAuth {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
