import * as horarioModelo from "../models/horarioModelo.js";
import { obtenerInfoLocal } from "../models/infoLocalModelo.js";
import { buscarUsuarioPorId } from "../models/usuarioModelo.js";
import { horaAMinutos } from "../utils/tiempoUtilidades.js";

// Admin también cuenta como especialista.
const esEspecialista = (usuario) => {
    return (
        usuario.rol === 'especialista' ||
        usuario.rol === 'admin'
    );
};

// Reglas de acceso: el especialista solo ve los suyos y el admin
// puede ver los de cualquiera, incluso si está inactivo
export const listarHorariosPorEspecialista = async (
    idEspecialista,
    rolEjecutor,
    idEjecutor
) => {
    if (rolEjecutor !== 'admin' && rolEjecutor !== 'especialista') {
        return {
            exito: false,
            error: "Solo disponible para especialistas."
        };
    }

    if (rolEjecutor === 'especialista' && idEjecutor !== idEspecialista) {
        return {
            exito: false,
            error:  "Solo puedes ver tus propios horarios."
        };
    }

    const especialista = await buscarUsuarioPorId(idEspecialista);

    if (!especialista) {
        return {
            exito: false,
            usuarioNoEncontrado: true
        };
    }

    if (!esEspecialista(especialista)) {
        return {
            exito: false,
            error: "El usuario no es especialista."
        };
    }

    if (especialista.estado !== "activo" && rolEjecutor !== 'admin') {
        return {
            exito: false,
            error: "El usuario no se encuentra activo."
        };
    }

    const horarios = await horarioModelo.listarHorariosPorEspecialista(
        idEspecialista
    );

    return {
        exito: true,
        horarios
    };
};

// Reglas del horario: especialista activo, día entre 1 y 7, fin
// mayor que inicio y dentro de apertura y cierre según semana o finde
export const crearOActualizarHorario = async (datos) => {
    const { id_especialista, dia_semana, hora_inicio, hora_fin } = datos;
    const minInicio = horaAMinutos(hora_inicio);
    const minFin = horaAMinutos(hora_fin);

    const especialista = await buscarUsuarioPorId(id_especialista);

    if (!especialista) {
        return {
            exito: false,
            usuarioNoEncontrado: true
        };
    }

    if (!esEspecialista(especialista)) {
        return {
            exito: false,
            error: "El usuario no es especialista."
        };
    }

    if (especialista.estado !== "activo") {
        return {
            exito: false,
            error: "El usuario no se encuentra activo."
        };
    }

    if (dia_semana < 1 || dia_semana > 7) {
        return {
            exito: false,
            error: "El día de la semana debe estar entre 1 y 7."
        }
    }

    if (minFin <= minInicio) {
        return {
            exito: false,
            error: "La hora de fin debe ser mayor que la hora de inicio."
        }
    }

    const infoLocal = await obtenerInfoLocal();

    if (!infoLocal) {
        return {
            exito: false,
            error: "Primero debe registrar la información del local."
        };
    }

    const esSemana = dia_semana >= 1 && dia_semana <= 5;

    const minApertura = horaAMinutos(
        esSemana
            ? infoLocal.hora_apertura_semana
            : infoLocal.hora_apertura_finde
    );

    const minCierre = horaAMinutos(
        esSemana
            ? infoLocal.hora_cierre_semana
            : infoLocal.hora_cierre_finde
    );

    if (minInicio < minApertura || minFin > minCierre) {
        return {
            exito: false,
            error: esSemana
                ? "El horario está fuera del rango de atención de la semana."
                : "El horario está fuera del rango de atención del fin de semana."
        };
    }

    const horario = await horarioModelo.crearOActualizarHorario(datos);

    return {
        exito: true,
        horario
    };
};

// No exige especialista activo para poder limpiar su horario,
// solo valida el día y que ese horario exista
export const eliminarHorario = async (idEspecialista, diaSemana) => {
    const especialista = await buscarUsuarioPorId(idEspecialista);

    if (!especialista) {
        return {
            exito: false,
            usuarioNoEncontrado: true
        };
    }

    if (!esEspecialista(especialista)) {
        return {
            exito: false,
            error: "El usuario no es especialista."
        };
    }

    if (diaSemana < 1 || diaSemana > 7) {
        return {
            exito: false,
            error: "El día de la semana debe estar entre 1 y 7."
        };
    }

    const eliminado = await horarioModelo.eliminarHorario(
        idEspecialista, diaSemana
    );

    if (!eliminado) {
        return {
            exito: false,
            error: "No existe horario para ese día."
        };
    }

    return {
        exito: true,
        horario: eliminado
    };
};
