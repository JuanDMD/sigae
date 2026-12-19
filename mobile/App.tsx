import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, BackHandler, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import CredencialScreen from './src/screens/CredencialScreen';
import EscanerScreen from './src/screens/EscanerScreen';
import InicioScreen from './src/screens/InicioScreen';
import LoginScreen from './src/screens/LoginScreen';
import { sesion, type Credencial, type UsuarioSesion } from './src/services/api';
import { estilos } from './src/theme';

/** Navegación simple por estado: inicio → carnet digital | modo guarda. */
type Pantalla = { nombre: 'inicio' } | { nombre: 'credencial'; credencial: Credencial } | { nombre: 'escaner' };

export default function App() {
  const [cargando, setCargando] = useState(true);
  const [usuario, setUsuario] = useState<UsuarioSesion | null>(null);
  const [pantalla, setPantalla] = useState<Pantalla>({ nombre: 'inicio' });

  useEffect(() => {
    sesion.cargar().then(setUsuario).finally(() => setCargando(false));
  }, []);

  // Botón "atrás" de Android: vuelve al inicio en lugar de cerrar la app.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (pantalla.nombre === 'inicio') return false;
      setPantalla({ nombre: 'inicio' });
      return true;
    });
    return () => sub.remove();
  }, [pantalla]);

  const volver = () => setPantalla({ nombre: 'inicio' });

  let contenido;
  if (cargando) {
    contenido = (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  } else if (!usuario) {
    contenido = <LoginScreen onIngreso={setUsuario} />;
  } else if (pantalla.nombre === 'credencial') {
    contenido = <CredencialScreen credencial={pantalla.credencial} onVolver={volver} />;
  } else if (pantalla.nombre === 'escaner') {
    contenido = <EscanerScreen onVolver={volver} />;
  } else {
    contenido = (
      <InicioScreen
        usuario={usuario}
        onAbrirCredencial={(credencial) => setPantalla({ nombre: 'credencial', credencial })}
        onAbrirEscaner={() => setPantalla({ nombre: 'escaner' })}
        onSalir={async () => {
          await sesion.cerrar();
          setUsuario(null);
        }}
      />
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={estilos.pantalla}>
        <StatusBar style="dark" />
        {contenido}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
