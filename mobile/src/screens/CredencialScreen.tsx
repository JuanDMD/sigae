import { useEffect, useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import Boton from '../components/Boton';
import { api, type Credencial } from '../services/api';
import { colores, estilos } from '../theme';

interface Props {
  credencial: Credencial;
  onVolver: () => void;
}

interface QrLocal {
  token: string;
  /** Momento de vencimiento según el reloj del celular. */
  expiraEn: number;
  vigencia: number;
}

/**
 * Carnet / boleta digital. El QR se renueva automáticamente antes de vencer,
 * por eso una captura de pantalla deja de ser válida en pocos segundos.
 */
export default function CredencialScreen({ credencial, onVolver }: Props) {
  const [qr, setQr] = useState<QrLocal | null>(null);
  const [ahora, setAhora] = useState(Date.now());
  const [error, setError] = useState<string | null>(null);
  const pidiendo = useRef(false);
  const ultimoIntento = useRef(0);

  useEffect(() => {
    const reloj = setInterval(() => setAhora(Date.now()), 1000);
    return () => clearInterval(reloj);
  }, []);

  useEffect(() => {
    if (credencial.estado !== 'ACTIVA' || pidiendo.current) return;
    if (qr && qr.expiraEn - ahora > 5000) return; // aún vigente
    if (ahora - ultimoIntento.current < 3000) return; // evita saturar la API si hay errores

    pidiendo.current = true;
    ultimoIntento.current = ahora;
    api
      .qr(credencial.id)
      .then((r) => {
        setQr({ token: r.token, expiraEn: Date.now() + r.vigenciaSegundos * 1000, vigencia: r.vigenciaSegundos });
        setError(null);
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => {
        pidiendo.current = false;
      });
  }, [ahora, qr, credencial]);

  const restante = qr ? Math.max(0, Math.ceil((qr.expiraEn - ahora) / 1000)) : 0;
  const esStaff = credencial.tipo === 'CARNET_STAFF';

  return (
    <ScrollView contentContainerStyle={estilos.contenido}>
      <View style={[estilos.tarjeta, { alignItems: 'center', gap: 8, borderTopWidth: 8, borderTopColor: esStaff ? colores.oscuro : colores.primario }]}>
        <Text style={{ fontSize: 13, letterSpacing: 2, color: colores.tenue }}>
          {esStaff ? 'CARNET DE PERSONAL' : 'BOLETA'} · {credencial.categoria.toUpperCase()}
        </Text>
        <Text style={estilos.titulo}>{credencial.titular.nombre}</Text>
        <Text style={estilos.subtitulo}>Doc. {credencial.titular.documento ?? '—'}</Text>

        <View style={{ padding: 12, backgroundColor: '#fff', marginVertical: 8 }}>
          {credencial.estado !== 'ACTIVA' ? (
            <Text style={[estilos.error, { fontSize: 18 }]}>Credencial revocada</Text>
          ) : qr ? (
            <QRCode value={qr.token} size={240} />
          ) : (
            <View style={{ width: 240, height: 240, justifyContent: 'center' }}>
              <Text style={[estilos.subtitulo, { textAlign: 'center' }]}>Generando QR…</Text>
            </View>
          )}
        </View>

        {qr && credencial.estado === 'ACTIVA' && (
          <View style={{ width: '100%', gap: 4 }}>
            <View style={{ height: 6, backgroundColor: colores.borde, borderRadius: 3 }}>
              <View
                style={{
                  height: 6,
                  borderRadius: 3,
                  width: `${(restante / qr.vigencia) * 100}%`,
                  backgroundColor: restante > 5 ? colores.ok : colores.mal,
                }}
              />
            </View>
            <Text style={[estilos.subtitulo, { textAlign: 'center' }]}>El código se renueva en {restante} s</Text>
          </View>
        )}
        {error && <Text style={estilos.error}>{error}</Text>}

        <Text style={{ fontSize: 17, fontWeight: '600', color: colores.texto, marginTop: 8 }}>{credencial.evento.nombre}</Text>
        <Text style={estilos.subtitulo}>{credencial.evento.lugar}</Text>
        <Text style={estilos.subtitulo}>Zonas: {credencial.zonas.map((z) => z.nombre).join(' · ')}</Text>
      </View>
      <Boton titulo="Volver" secundario onPress={onVolver} />
    </ScrollView>
  );
}
