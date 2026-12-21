import {
    esQueryEnteraPositiva,
    validarHoras
} from "../utils/validacionUtilidades.js";

// Forma del body antes del controlador: especialista y día enteros
// y horas con formato válido, las reglas van en el servicio
export const validarHorario = (req, res, next) => {
    const { id_especialista, dia_semana, hora_inicio, hora_fin } = req.body;

    const infoHoras = [
        {
            hora: hora_inicio,
            campo: "La hora de inicio"
        },
        {
            hora: hora_fin,
            campo: "La hora de fin"
        }
    ];

    if (!Number.isInteger(id_especialista)) {
        return res.status(400).json({
            error: "El identificador del especialista debe ser un número entero."
        });
    }

    if (!Number.isInteger(dia_semana)) {
        return res.status(400).json({
            error: "El día de la semana debe ser un número entero."
        });
    }

    const errorHoras = validarHoras(infoHoras);

    if (errorHoras !== null) {
        return res.status(400).json({
            error: errorHoras
        });
    }

    next();
};

// El id viene por query como texto, se exige entero positivo
// antes de que el controlador lo pase a número
export const validarListarHorarios = (req, res, next) => {
    if (!esQueryEnteraPositiva(req.query.idEspecialista)) {
        return res.status(400).json({
            error: "El identificador del especialista debe ser un número entero."
        });
    }

    next();
};

// Especialista y día vienen por query como texto, se exigen
// enteros positivos antes de pasar al controlador
export const validarEliminarHorario = (req, res, next) => {
    if (!esQueryEnteraPositiva(req.query.idEspecialista)) {
        return res.status(400).json({
            error: "El identificador del especialista debe ser un número entero."
        });
    }

    if (!esQueryEnteraPositiva(req.query.diaSemana)) {
        return res.status(400).json({
            error: "El día de la semana debe ser un número entero."
        });
    }

    next();
};
