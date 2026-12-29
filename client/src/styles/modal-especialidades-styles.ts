import { StyleSheet } from 'react-native';

export const modalEspecialidadesStyles = StyleSheet.create({
  filaEspecialidad: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  opcionSeleccionada: {
    backgroundColor: 'rgba(228, 43, 184, 0.25)',
    borderColor: 'rgba(228, 43, 184, 0.5)'
  },
  especialidadesCompletas: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8
  }
});
