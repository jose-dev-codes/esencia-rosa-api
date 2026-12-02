import { TouchableOpacity, Text } from 'react-native';
import { botonFlotanteStyles } from '@/styles/boton-flotante-styles';
import type { ComponentType } from 'react';

type BotonFlotanteProps = {
  texto: string,
  onPress: () => void,
  icono: ComponentType<{
    size?: number;
    color?: string;
    strokeWidth?: number
  }>
  iconSize?: number,
  strokeWidth?: number,
  bottom?: number,
  gap?: number
};

const BotonFlotante = ({
  texto,
  onPress,
  icono: Icono,
  bottom,
  iconSize = 28,
  strokeWidth = 2,
  gap = 10
}: BotonFlotanteProps) => {
  return (
    <TouchableOpacity
      style={[
        botonFlotanteStyles.botonFlotante,
        { bottom, gap }
      ]}
      onPress={onPress}
    >
      <Icono
        size={iconSize}
        color='#FFFFFF'
        strokeWidth={strokeWidth}
      />
      <Text style={botonFlotanteStyles.textoBotonFlotante}>{texto}</Text>
    </TouchableOpacity>
  );
};

export default BotonFlotante;
