import { Text, View, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { IconChevronLeft } from '@tabler/icons-react-native';
import { encabezadoStyles } from '@/styles/encabezado-styles';

type EncabezadoPrpos = {
  titulo: string;
  mostrarAtras?: boolean;
  alPresionarAtras?: () => void
};

const Encabezado = ({
  titulo,
  mostrarAtras = false,
  alPresionarAtras,
}: EncabezadoPrpos) => {
  return (
    <View style={encabezadoStyles.encabezado}>
      {mostrarAtras && (
        <TouchableOpacity
          style={encabezadoStyles.botonAtras}
          onPress={alPresionarAtras ?? (() => router.back())}
        >
          <IconChevronLeft
            size={26}
            color='#FFFFFF'
            strokeWidth={2.5}
          />
        </TouchableOpacity>
      )}

      <Text style={encabezadoStyles.tituloEncabezado}>
        {titulo}
      </Text>
    </View>
  );
};

export default Encabezado;
