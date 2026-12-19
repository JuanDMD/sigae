/** Cliente de la API para el puesto de control. La URL del servidor es configurable. */

export type TipoMovimiento = 'ENTRADA' | 'SALIDA';

export interface UsuarioSesion {
  id: string;
  nombre: string;
  email: string;
  rol: 'ADMIN' | 'OPERADOR' | 'ASISTENTE';
}

export interface Evento {
  id: string;
  nombre: string;
  lugar: string;
  fechaInicio: string;
  fechaFin: string;
}

export interface Zona {
  id: string;
  nombre: string;
  aforo: number | null;
  ocupacion: number;
}

export interface ResultadoValidacion {
  permitido: boolean;
  motivo: string;
  mensaje: string;
  tipo: TipoMovimiento;
  zona: string;
  fecha: string;
  titular: { nombre: string; documento: string | null; tipo: string; categoria: string } | null;
}

const URL_POR_DEFECTO = (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:3000/api';

export const config = {
  obtenerServidor: () => localStorage.getItem('sigae.servidor') ?? URL_POR_DEFECTO,
  guardarServidor: (url: string) => localStorage.setItem('sigae.servidor', url.replace(/\/+$/, '')),
};

let token: string | null = null;

async function solicitar<T>(ruta: string, opciones: RequestInit = {}): Promise<T> {
  const servidor = config.obtenerServidor();
  let respuesta: Response;
  try {
    respuesta = await fetch(`${servidor}${ruta}`, {
      ...opciones,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
  } catch {
    throw new Error(`Sin conexión con el servidor (${servidor})`);
  }
  const cuerpo = await respuesta.json().catch(() => null);
  if (!respuesta.ok) {
    const mensaje = Array.isArray(cuerpo?.message) ? cuerpo.message.join('. ') : cuerpo?.message;
    throw new Error(mensaje ?? `Error ${respuesta.status}`);
  }
  return cuerpo as T;
}

export const api = {
  async login(email: string, password: string): Promise<UsuarioSesion> {
    const r = await solicitar<{ accessToken: string; usuario: UsuarioSesion }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (r.usuario.rol === 'ASISTENTE') throw new Error('Solo operadores o administradores pueden usar el puesto de control');
    token = r.accessToken;
    return r.usuario;
  },
  cerrarSesion: () => {
    token = null;
  },
  eventos: () => solicitar<Evento[]>('/eventos'),
  zonas: (eventoId: string) => solicitar<Zona[]>(`/eventos/${eventoId}/zonas`),
  validar: (datos: { token: string; zonaId: string; tipo: TipoMovimiento; puntoControl?: string }) =>
    solicitar<ResultadoValidacion>('/accesos/validar', { method: 'POST', body: JSON.stringify(datos) }),
};
