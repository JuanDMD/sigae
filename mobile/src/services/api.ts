import * as SecureStore from 'expo-secure-store';

/** Cliente de la API REST para la app móvil. El token se guarda cifrado en el dispositivo. */

export type Rol = 'ADMIN' | 'OPERADOR' | 'ASISTENTE';
export type TipoMovimiento = 'ENTRADA' | 'SALIDA';

export interface UsuarioSesion {
  id: string;
  nombre: string;
  email: string;
  rol: Rol;
}

export interface Credencial {
  id: string;
  tipo: 'BOLETA' | 'CARNET_STAFF';
  categoria: string;
  estado: 'ACTIVA' | 'REVOCADA';
  titular: { nombre: string; documento: string | null; email: string };
  evento: { id: string; nombre: string; lugar: string; fechaInicio: string; fechaFin: string };
  zonas: { id: string; nombre: string }[];
}

export interface QrDinamico {
  token: string;
  expiraEn: string;
  vigenciaSegundos: number;
}

export interface Evento {
  id: string;
  nombre: string;
}

export interface Zona {
  id: string;
  nombre: string;
}

export interface ResultadoValidacion {
  permitido: boolean;
  mensaje: string;
  tipo: TipoMovimiento;
  zona: string;
  titular: { nombre: string; documento: string | null; tipo: string; categoria: string } | null;
}

const URL_POR_DEFECTO = process.env.EXPO_PUBLIC_API_URL ?? 'http://192.168.1.50:3000/api';
const CLAVE_TOKEN = 'sigae.token';
const CLAVE_SERVIDOR = 'sigae.servidor';

let token: string | null = null;
let servidor = URL_POR_DEFECTO;

export const sesion = {
  async cargar(): Promise<UsuarioSesion | null> {
    servidor = (await SecureStore.getItemAsync(CLAVE_SERVIDOR)) ?? URL_POR_DEFECTO;
    token = await SecureStore.getItemAsync(CLAVE_TOKEN);
    if (!token) return null;
    try {
      return await solicitar<UsuarioSesion>('/auth/perfil');
    } catch {
      await sesion.cerrar();
      return null;
    }
  },
  servidor: () => servidor,
  async cerrar() {
    token = null;
    await SecureStore.deleteItemAsync(CLAVE_TOKEN);
  },
};

async function solicitar<T>(ruta: string, opciones: RequestInit = {}): Promise<T> {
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
  async login(url: string, email: string, password: string): Promise<UsuarioSesion> {
    servidor = url.trim().replace(/\/+$/, '');
    await SecureStore.setItemAsync(CLAVE_SERVIDOR, servidor);
    const r = await solicitar<{ accessToken: string; usuario: UsuarioSesion }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: email.trim(), password }),
    });
    token = r.accessToken;
    await SecureStore.setItemAsync(CLAVE_TOKEN, token);
    return r.usuario;
  },
  misCredenciales: () => solicitar<Credencial[]>('/credenciales/mias'),
  qr: (credencialId: string) => solicitar<QrDinamico>(`/credenciales/${credencialId}/qr`),
  eventos: () => solicitar<Evento[]>('/eventos'),
  zonas: (eventoId: string) => solicitar<Zona[]>(`/eventos/${eventoId}/zonas`),
  validar: (datos: { token: string; zonaId: string; tipo: TipoMovimiento; puntoControl?: string }) =>
    solicitar<ResultadoValidacion>('/accesos/validar', { method: 'POST', body: JSON.stringify(datos) }),
};
