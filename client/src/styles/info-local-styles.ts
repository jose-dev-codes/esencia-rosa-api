import { StyleSheet } from 'react-native';

export const infoLoacalStyles = StyleSheet.create({
  infoLocal: {
    padding: 15,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    marginBottom: 20
  },
  formatoCelda: {
    width: '100%',
    padding: 5,
    flexShrink: 1,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    backgroundColor: '',
    borderColor: 'rgba(217, 34, 172, 0.40)'
  },
  textoDias: {
    fontSize: 14,
    color: '#5F5359',
    fontFamily: 'Poppins_500Medium',
    lineHeight: 19,
    marginBottom: 8
  },
  contenidoTarjeta: {
    padding: 10,
    gap: 5
  },
  textoDatoTarjeta: {
    fontSize: 14,
    fontFamily: 'Poppins_500Medium',
    color: '#8F1568',
    lineHeight: 18,
    marginVertical: 5
  },
  contenedorDato: {
    flex: 1,
    gap: 5
  }
});
