export default function Mensaje({ error }: { error: string | null }) {
  return error ? <p className="error" role="alert">{error}</p> : null;
}

export const textoError = (e: unknown) => (e instanceof Error ? e.message : 'Error inesperado');

export const formatoFecha = (iso: string) =>
  new Date(iso).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' });
