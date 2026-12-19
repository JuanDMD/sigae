import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput } from 'react-native';
import Boton from '../components/Boton';
import { api, sesion, type UsuarioSesion } from '../services/api';
import { estilos } from '../theme';

export default function LoginScreen({ onIngreso }: { onIngreso: (u: UsuarioSesion) => void }) {
  const [servidor, setServidor] = useState(sesion.servidor());
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [verServidor, setVerServidor] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  async function ingresar() {
    setError(null);
    setCargando(true);
    try {
      onIngreso(await api.login(servidor, email, password));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error inesperado');
    } finally {
      setCargando(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={[estilos.contenido, { flexGrow: 1, justifyContent: 'center' }]}>
        <Text style={[estilos.titulo, { fontSize: 34 }]}>SIGAE</Text>
        <Text style={estilos.subtitulo}>Tu boleta y carnet digital para eventos</Text>
        <TextInput
          style={estilos.input}
          placeholder="Correo"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />
        <TextInput
          style={estilos.input}
          placeholder="Contraseña"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />
        {verServidor && (
          <TextInput
            style={estilos.input}
            placeholder="URL de la API"
            autoCapitalize="none"
            value={servidor}
            onChangeText={setServidor}
          />
        )}
        {error && <Text style={estilos.error}>{error}</Text>}
        <Boton titulo="Ingresar" onPress={ingresar} cargando={cargando} />
        <Text style={[estilos.subtitulo, { textAlign: 'center' }]} onPress={() => setVerServidor((v) => !v)}>
          {verServidor ? 'Ocultar servidor' : 'Configurar servidor'}
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
