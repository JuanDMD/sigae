import { StyleSheet } from 'react-native';

export const colores = {
  fondo: '#f1f5f9',
  superficie: '#ffffff',
  oscuro: '#0f172a',
  texto: '#1e293b',
  tenue: '#64748b',
  primario: '#1d4ed8',
  borde: '#e2e8f0',
  ok: '#15803d',
  mal: '#b91c1c',
};

export const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colores.fondo },
  contenido: { padding: 20, gap: 12 },
  titulo: { fontSize: 24, fontWeight: '700', color: colores.texto },
  subtitulo: { fontSize: 15, color: colores.tenue },
  tarjeta: {
    backgroundColor: colores.superficie,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: colores.borde,
  },
  input: {
    backgroundColor: colores.superficie,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: colores.texto,
  },
  boton: { backgroundColor: colores.primario, borderRadius: 10, paddingVertical: 14, alignItems: 'center' },
  botonSecundario: {
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: colores.superficie,
  },
  botonTexto: { color: '#fff', fontSize: 16, fontWeight: '600' },
  botonTextoSecundario: { color: colores.texto, fontSize: 15 },
  error: { color: colores.mal },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colores.borde,
    backgroundColor: colores.superficie,
  },
  chipActivo: { backgroundColor: colores.primario, borderColor: colores.primario },
});
