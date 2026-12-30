import type { Credencial, Evento, RegistroAcceso, Rol, TipoCredencial, Usuario, UsuarioSesion, Zona } from './types';

/**
 * Cliente HTTP de la API REST. Es el único punto del frontend que conoce la red:
 * las páginas solo llaman a estas funciones (separación presentación / servicios).
 */
const API_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:3000/api';
const CLAVE_TOKEN = 'sigae.token';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export const sesion = {
  obtenerToken: () => localStorage.getItem(CLAVE_TOKEN),
  guardarToken: (token: string) => localStorage.setItem(CLAVE_TOKEN, token),
  cerrar: () => localStorage.removeItem(CLAVE_TOKEN),
};

async function solicitar<T>(ruta: string, opciones: RequestInit = {}): Promise<T> {
  const token = sesion.obtenerToken();
  let respuesta: Response;
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, {
      ...opciones,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...opciones.headers,
      },
    });
  } catch {
    throw new ApiError(0, `No se pudo conectar con la API (${API_URL})`);
  }

  const cuerpo = await respuesta.json().catch(() => null);
  if (!respuesta.ok) {
    const mensaje = Array.isArray(cuerpo?.message) ? cuerpo.message.join('. ') : cuerpo?.message;
    if (respuesta.status === 401 && ruta !== '/auth/login') {
      sesion.cerrar();
      window.location.assign('/login');
    }
    throw new ApiError(respuesta.status, mensaje ?? `Error ${respuesta.status}`);
  }
  return cuerpo as T;
}

const enviar = <T>(metodo: string, ruta: string, datos?: unknown) =>
  solicitar<T>(ruta, { method: metodo, body: datos === undefined ? undefined : JSON.stringify(datos) });

export const api = {
  login: (email: string, password: string) =>
    enviar<{ accessToken: string; usuario: UsuarioSesion }>('POST', '/auth/login', { email, password }),
  perfil: () => solicitar<UsuarioSesion>('/auth/perfil'),

  listarUsuarios: () => solicitar<Usuario[]>('/usuarios'),
  crearUsuario: (datos: { nombre: string; email: string; documento?: string; password: string; rol: Rol }) =>
    enviar<Usuario>('POST', '/usuarios', datos),
  cambiarEstadoUsuario: (id: string, activo: boolean) =>
    enviar<Usuario>('PATCH', `/usuarios/${id}/estado`, { activo }),

  listarEventos: () => solicitar<Evento[]>('/eventos'),
  obtenerEvento: (id: string) => solicitar<Evento & { zonas: Zona[] }>(`/eventos/${id}`),
  crearEvento: (datos: Omit<Evento, 'id' | 'descripcion'> & { descripcion?: string }) =>
    enviar<Evento>('POST', '/eventos', datos),
  listarZonas: (eventoId: string) => solicitar<Zona[]>(`/eventos/${eventoId}/zonas`),
  crearZona: (eventoId: string, datos: { nombre: string; descripcion?: string; aforo?: number }) =>
    enviar<Zona>('POST', `/eventos/${eventoId}/zonas`, datos),

  listarCredenciales: (eventoId: string) => solicitar<Credencial[]>(`/credenciales?eventoId=${eventoId}`),
  emitirCredencial: (datos: {
    eventoId: string;
    usuarioId: string;
    tipo: TipoCredencial;
    categoria: string;
    zonaIds: string[];
  }) => enviar<Credencial>('POST', '/credenciales', datos),
  revocarCredencial: (id: string) => enviar<Credencial>('PATCH', `/credenciales/${id}/revocar`),

  bitacora: (eventoId: string, limite = 50) =>
    solicitar<RegistroAcceso[]>(`/accesos?eventoId=${eventoId}&limite=${limite}`),
};
