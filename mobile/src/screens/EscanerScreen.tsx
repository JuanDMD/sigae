import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import Boton from '../components/Boton';
import { api, type Evento, type ResultadoValidacion, type TipoMovimiento, type Zona } from '../services/api';
import { colores, estilos } from '../theme';

/** Modo guarda: el operador valida credenciales con la cámara del celular. */
export default function EscanerScreen({ onVolver }: { onVolver: () => void }) {
  const [permiso, pedirPermiso] = useCameraPermissions();
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [eventoId, setEventoId] = useState<string | null>(null);
  const [zonas, setZonas] = useState<Zona[]>([]);
  const [zonaId, setZonaId] = useState<string | null>(null);
  const [tipo, setTipo] = useState<TipoMovimiento>('ENTRADA');
  const [resultado, setResultado] = useState<ResultadoValidacion | null>(null);
  const [error, setError] = useState<string | null>(null);
  const ocupado = useRef(false);

  useEffect(() => {
    api.eventos().then(setEventos).catch((e: Error) => setError(e.message));
  }, []);

  useEffect(() => {
    setZonaId(null);
    setZonas([]);
    if (eventoId) api.zonas(eventoId).then(setZonas).catch((e: Error) => setError(e.message));
  }, [eventoId]);

  async function alEscanear({ data }: BarcodeScanningResult) {
    if (ocupado.current || !zonaId) return;
    ocupado.current = true;
    setError(null);
    try {
      setResultado(await api.validar({ token: data, zonaId, tipo, puntoControl: 'Móvil' }));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al validar');
    }
    // Pausa breve para que el guarda vea el resultado antes de la siguiente lectura.
    setTimeout(() => {
      setResultado(null);
      ocupado.current = false;
    }, 2500);
  }

  const Chip = ({ activo, texto, onPress }: { activo: boolean; texto: string; onPress: () => void }) => (
    <Pressable onPress={onPress} style={[estilos.chip, activo && estilos.chipActivo]}>
      <Text style={{ color: activo ? '#fff' : colores.texto }}>{texto}</Text>
    </Pressable>
  );

  if (!permiso) return null;
  if (!permiso.granted) {
    return (
      <View style={[estilos.contenido, { flex: 1, justifyContent: 'center' }]}>
        <Text style={estilos.subtitulo}>Se necesita permiso de cámara para escanear credenciales.</Text>
        <Boton titulo="Conceder permiso" onPress={pedirPermiso} />
        <Boton titulo="Volver" secundario onPress={onVolver} />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={estilos.contenido}>
      <Text style={estilos.titulo}>Modo guarda</Text>

      <Text style={estilos.subtitulo}>Evento</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {eventos.map((ev) => (
          <Chip key={ev.id} activo={ev.id === eventoId} texto={ev.nombre} onPress={() => setEventoId(ev.id)} />
        ))}
      </View>

      {eventoId && (
        <>
          <Text style={estilos.subtitulo}>Zona</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {zonas.map((z) => (
              <Chip key={z.id} activo={z.id === zonaId} texto={z.nombre} onPress={() => setZonaId(z.id)} />
            ))}
          </View>
        </>
      )}

      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Chip activo={tipo === 'ENTRADA'} texto="Entrada" onPress={() => setTipo('ENTRADA')} />
        <Chip activo={tipo === 'SALIDA'} texto="Salida" onPress={() => setTipo('SALIDA')} />
      </View>

      {zonaId ? (
        <View style={{ height: 340, borderRadius: 16, overflow: 'hidden' }}>
          <CameraView
            style={{ flex: 1 }}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={resultado ? undefined : alEscanear}
          />
          {resultado && (
            <View
              style={{
                position: 'absolute',
                inset: 0,
                justifyContent: 'center',
                alignItems: 'center',
                padding: 20,
                backgroundColor: resultado.permitido ? 'rgba(21,128,61,0.92)' : 'rgba(185,28,28,0.92)',
              }}
            >
              <Text style={{ color: '#fff', fontSize: 26, fontWeight: '700', textAlign: 'center' }}>
                {resultado.permitido ? '✔ ' : '✖ '}
                {resultado.mensaje}
              </Text>
              {resultado.titular && (
                <Text style={{ color: '#fff', fontSize: 17, marginTop: 8, textAlign: 'center' }}>
                  {resultado.titular.nombre} · {resultado.titular.categoria}
                </Text>
              )}
            </View>
          )}
        </View>
      ) : (
        <Text style={estilos.subtitulo}>Seleccione el evento y la zona para activar la cámara.</Text>
      )}

      {error && <Text style={estilos.error}>{error}</Text>}
      <Boton titulo="Volver" secundario onPress={onVolver} />
    </ScrollView>
  );
}
