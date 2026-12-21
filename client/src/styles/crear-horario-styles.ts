import { StyleSheet } from 'react-native';

export const crearHorarioStyle = StyleSheet.create({
  contenedorTarjetas: {
    width: '100%',
    marginBottom: 8
  },
  contenedorSelectores: {
    flexDirection: 'row',
    gap: 8
  },
  filaDato: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8
  },
  tarjetaDiaSemana: {
    flex: 1,
    height: 50,
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    boxShadow: '0px 1px 3px 1px rgba(0, 0, 0, 0.04)'
  },
  checkBox: {
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#D922AC',
    borderRadius: 5,
    height: 20,
    width: 20
  },
  fondoCheckIcono: {
    justifyContent: 'center',
    alignItems: 'center',
    height: 19,
    width: 19,
    borderRadius: 4,
    backgroundColor: '#D922AC'
  },
  tituloTarjetaDia: {
    flex: 1,
    color: '#8F1568',
    fontSize: 14,
    fontFamily: 'Poppins_500Medium',
    lineHeight: 19
  },
  contenedorTexto: {
    marginHorizontal: 20
  },
  tarjetExpandida: {
    paddingHorizontal: 12,
    paddingBottom: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16
  }
});
