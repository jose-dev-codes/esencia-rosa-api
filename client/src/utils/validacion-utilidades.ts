import { obtenerUnDia } from "./calendario-utilidades";

// Validación de la hora
type TipoHora =
  | 'aperturaSemana'
  | 'cierreSemana'
  | 'aperturaFinde'
  | 'cierreFinde'
  | 'cierreDia'
  | 'aperturaDia'
  | 'inicioHorario'
  | 'finHorario';

export const crearRequisitosHora = (
  hora: string,
  tipoHora?: TipoHora,
  diaSemana?: number
) => {
  const frasesHora: Record<TipoHora, string> = {
    aperturaSemana: 'apertura de la semana',
    cierreSemana: 'cierre de la semana',
    aperturaFinde: 'apertura del fin de semana',
    cierreFinde: 'cierre del fin de semana',
    aperturaDia: 'apertura',
    cierreDia: 'cierre',
    inicioHorario: 'inicio',
    finHorario: 'fin'
  };

  const dia = obtenerUnDia(diaSemana ?? 0);

  return [
    {
      condicion: hora.trim().length > 0,
      mensaje: tipoHora
        ? diaSemana
          ? `La hora de ${frasesHora[tipoHora]}` +
          ` del ${dia?.nombre?.toLowerCase()} es obligatoria.`
          : `La hora de ${frasesHora[tipoHora]} es obligatoria.`
        : 'La hora es obligatoria.'
    },
    {
      condicion: /^\d{2}:\d{2}$/.test(hora),
      mensaje: tipoHora
        ? `${frasesHora[tipoHora]} debe tener el formato HH:MM.`
        : 'La hora debe tener el formato HH:MM.'
    }
  ];
};

export const crearRequisitosTelefono = (telefono: string) => {
  return [
    {
      condicion: telefono.trim().length > 0,
      mensaje: 'El teléfono es obligatorio.'
    },
    {
      condicion: telefono.length >= 10,
      mensaje: 'El teléfono debe tener al menos 10 dígitos.'
    },
    {
      condicion: telefono.length <= 15,
      mensaje: 'El teléfono no puede superar los 15 dígitos.'
    },
    {
      condicion: /^[0-9]+$/.test(telefono),
      mensaje: 'El teléfono solo debe contener números.'
    },
  ];
};
