import { obtenerError, Requisito } from '../utils/formulario-utilidades';

// Un solo error, el primero que falle, en este orden
export const validarCrearEspecialidades = (
  idUsuario: string,
  especialidades: number[]
) => {
  const requisitosCrearEspecialidades: Requisito[] = [
    {
      condicion: idUsuario.trim().length > 0,
      mensaje: 'El especialista es obligatorio.'
    },
    {
      condicion: /^\d+$/.test(idUsuario.trim()),
      mensaje: 'El especialista debe ser un número entero.'
    },
    {
      condicion: Array.isArray(especialidades) && especialidades.length > 0,
      mensaje: 'La especialidad es obligatoria.'
    },
    {
      condicion: especialidades.every((id) => Number.isInteger(id) && id > 0),
      mensaje: 'Cada especialidad debe ser un número entero.'
    },
    {
      condicion: new Set(especialidades).size === especialidades.length,
      mensaje: 'No se puede repetir la misma especialidad.'
    }
  ];

  return obtenerError(requisitosCrearEspecialidades) ?? '';
};

export const validarEliminarEspecialidad = (
  idUsuario: string,
  idServicio: string
) => {
  const requisitosEliminarEspecialidad: Requisito[] = [
    {
      condicion: idUsuario.trim().length > 0,
      mensaje: 'El especialista es obligatorio.'
    },
    {
      condicion: /^\d+$/.test(idUsuario.trim()),
      mensaje: 'El especialista debe ser un número entero.'
    },
    {
      condicion: idServicio.trim().length > 0,
      mensaje: 'La especialidad es obligatoria.'
    },
    {
      condicion: /^\d+$/.test(idServicio.trim()),
      mensaje: 'La especialidad debe ser un número entero.'
    }
  ];

  return obtenerError(requisitosEliminarEspecialidad) ?? '';
};
