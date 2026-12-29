import { peticionAutenticada } from './peticion-servicio';

// Crea especialidades desde el panel, solo admin.
export const crearEspecialidades = async (
  idUsuario: string,
  especialidades: number[]
) => {
  return peticionAutenticada('/especialidades', {
    method: 'POST',
    body: JSON.stringify({
      id_usuario: Number(idUsuario),
      especialidades
    })
  });
};

// Elimina una especialidad desde el panel, solo admin.
export const eliminarEspecialidad = async (
  idUsuario: string,
  idServicio: string
) => {
  return peticionAutenticada(
    `/especialidades?idUsuario=${idUsuario}&idServicio=${idServicio}`, {
      method: 'DELETE'
    });
};
