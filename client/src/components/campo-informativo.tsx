import {StyleSheet, Text, View} from 'react-native'

import { campoFormularioStyles } from '@/styles/campo-formulario-styles'
import { crearCitaStyles } from '@/styles/crear-cita-styles'
import { MaterialCommunityIcons } from '@expo/vector-icons';

type CampoInformativoPorps = {
  etiqueta: string;
  valor: string;
  nombreIcono?: React.ComponentProps<
    typeof MaterialCommunityIcons
  >['name'];
  color?: string
  marginBottom?: number;
};
const CampoInformativo = ({
  etiqueta,
  valor,
  nombreIcono,
  marginBottom = 15,
  color = '#D922AC'
}: CampoInformativoPorps) => {
  return (
    <>
      <Text style={campoFormularioStyles.etiqueta}>
        {etiqueta}
      </Text>

      <View
        style={[
          crearCitaStyles.selectorServicio,
          { marginBottom , position: 'relative'}
        ]}
      >
        <MaterialCommunityIcons
          name={nombreIcono}
          size={24}
          color={color}
        />

        <Text style={crearCitaStyles.textoSelector}>
          {valor}
        </Text>

        <View style={campoInformativoStyles.pastilla}>
          <MaterialCommunityIcons
            name='lock'
            size={14}
            color='#D922AC'
          />
        </View>
      </View>
    </>
  );
};

const campoInformativoStyles = StyleSheet.create({
  pastilla: {
    position: 'absolute',
    bottom: -10,
    right: 12,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E42BB8',
    borderRadius: 10,
    paddingHorizontal: 5,
    paddingVertical: 2
  }
});

export default CampoInformativo;
