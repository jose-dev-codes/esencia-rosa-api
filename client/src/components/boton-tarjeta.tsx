import { Text, TouchableOpacity } from 'react-native';
import type { IconoTabler } from '@/utils/global-utilidades';
import { botonTarjetaStyles } from '@/styles/boton-tarjeta-styles';

type BotonTarjetaProps = {
  texto?: string,
  icono?: IconoTabler,
  onPress: () => void,
  flex?: number,
  variante?: 'principal' | 'peligro',
  borderColor?: string,
  paddingVertical?: number,
  paddingHorizontal?: number,
};

// Botón plano, sin sombra, para usar dentro de las tarjetas de citas.
const BotonTarjeta = ({
  texto,
  icono: Icono,
  onPress,
  flex,
  variante = 'principal',
  borderColor = 'rgba(228, 43, 184, 0.15)',
  paddingVertical = 12,
  paddingHorizontal
}: BotonTarjetaProps) => {
  return (
    <TouchableOpacity
      style={[
        botonTarjetaStyles.boton,
        {
          flex,
          backgroundColor:
            variante === 'principal'
              ? 'rgba(255, 84, 212, 0.25)'
              : 'rgba(214, 48, 49, 0.25)',
          borderColor:
            variante === 'principal'
              ? borderColor
              : 'rgba(214, 48, 49, 0.15)',
          paddingVertical,
          paddingHorizontal
        }
      ]}
      onPress={onPress}
    >
      {Icono && (
        <Icono
          size={29}
          color={variante === 'principal' ? '#E42BB8' : '#D63031'}
          strokeWidth={1.8}
        />
      )}

      {texto && (
        <Text style={[
          botonTarjetaStyles.textoBoton,
          {
            color: variante === 'principal' ? '#E42BB8' : '#D63031'
          }
        ]}>{texto}</Text>
      )}
    </TouchableOpacity>
  );
};

export default BotonTarjeta;
