import { crearRequisitosHora } from './../utils/validacion-utilidades';
import { obtenerError } from '@/utils/formulario-utilidades';

import type { ErroresHorario } from '@/types/horarios';

// Forma antes de enviar al back: especialista y día enteros,
// horas válidas y fin mayor que inicio, error por campo
export const validarHorario = (
  idEspecialista: string,
  diaSemana: string,
  horaInicio: string,
  horaFin: string
) => {
  const errores: ErroresHorario = {};

  if (idEspecialista.trim().length === 0) {
    errores.idEspecialista = 'El especialista es obligatorio.';
  } else if (!Number.isInteger(Number(idEspecialista))) {
    errores.idEspecialista = 'El identificador del especialista debe ser un número.';
  }
  if (diaSemana.trim().length === 0) {
    errores.diaSemana = 'El día es obligatorio.';
  } else if ((!Number.isInteger(Number(diaSemana)))) {
    errores.diaSemana = 'El día debe ser un número entero.'
  }

  const errorInicio = obtenerError(crearRequisitosHora(
    horaInicio, 'inicioHorario', Number(diaSemana)
  ));

  if (errorInicio) errores.horaInicio = errorInicio;

  const errorFin = obtenerError(crearRequisitosHora(
    horaFin, 'finHorario', Number(diaSemana)
  ));

  if (errorFin) errores.horaFin = errorFin;

  if (!errorInicio && !errorFin && horaFin <= horaInicio) {
    errores.horaFin = 'La hora de fin debe ser mayor que la hora de inicio.';
  }

  return errores;
};
