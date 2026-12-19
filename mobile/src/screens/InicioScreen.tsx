import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, RefreshControl, Text, View } from 'react-native';
import Boton from '../components/Boton';
import { api, type Credencial, type UsuarioSesion } from '../services/api';
import { colores, estilos } from '../theme';

interface Props {
  usuario: UsuarioSesion;
  onAbrirCredencial: (c: Credencial) => void;
  onAbrirEscaner: () => void;
  onSalir: () => void;
}

export default function InicioScreen({ usuario, onAbrirCredencial, onAbrirEscaner, onSalir }: Props) {
  const [credenciales, setCredenciales] = useState<Credencial[]>([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const puedeEscanear = usuario.rol === 'OPERADOR' || usuario.rol === 'ADMIN';

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      setCredenciales(await api.misCredenciales());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al cargar');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  return (
    <FlatList
      contentContainerStyle={estilos.contenido}
      data={credenciales}
      keyExtractor={(c) => c.id}
      refreshControl={<RefreshControl refreshing={cargando} onRefresh={cargar} />}
      ListHeaderComponent={
        <View style={{ gap: 12 }}>
          <Text style={estilos.titulo}>Hola, {usuario.nombre.split(' ')[0]}</Text>
          {puedeEscanear && <Boton titulo="Modo guarda: escanear QR" onPress={onAbrirEscaner} />}
          <Text style={[estilos.subtitulo, { marginTop: 8 }]}>Mis credenciales</Text>
          {error && <Text style={estilos.error}>{error}</Text>}
        </View>
      }
      ListEmptyComponent={
        !cargando ? <Text style={estilos.subtitulo}>No tienes boletas ni carnets asignados.</Text> : undefined
      }
      renderItem={({ item }) => (
        <Pressable onPress={() => onAbrirCredencial(item)} style={estilos.tarjeta}>
          <Text style={{ fontSize: 17, fontWeight: '600', color: colores.texto }}>{item.evento.nombre}</Text>
          <Text style={estilos.subtitulo}>
            {item.tipo === 'BOLETA' ? 'Boleta' : 'Carnet de personal'} · {item.categoria}
          </Text>
          <Text style={estilos.subtitulo}>Zonas: {item.zonas.map((z) => z.nombre).join(', ')}</Text>
          <Text style={{ marginTop: 6, color: item.estado === 'ACTIVA' ? colores.ok : colores.mal }}>
            {item.estado === 'ACTIVA' ? 'Toca para mostrar tu QR' : 'Credencial revocada'}
          </Text>
        </Pressable>
      )}
      ListFooterComponent={<View style={{ marginTop: 12 }}><Boton titulo="Cerrar sesión" secundario onPress={onSalir} /></View>}
      ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
    />
  );
}
