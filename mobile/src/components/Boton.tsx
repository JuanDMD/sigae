import { ActivityIndicator, Pressable, Text } from 'react-native';
import { estilos } from '../theme';

interface Props {
  titulo: string;
  onPress: () => void;
  secundario?: boolean;
  cargando?: boolean;
  deshabilitado?: boolean;
}

export default function Boton({ titulo, onPress, secundario, cargando, deshabilitado }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={cargando || deshabilitado}
      style={({ pressed }) => [
        secundario ? estilos.botonSecundario : estilos.boton,
        { opacity: pressed || deshabilitado ? 0.6 : 1 },
      ]}
    >
      {cargando ? (
        <ActivityIndicator color={secundario ? undefined : '#fff'} />
      ) : (
        <Text style={secundario ? estilos.botonTextoSecundario : estilos.botonTexto}>{titulo}</Text>
      )}
    </Pressable>
  );
}
