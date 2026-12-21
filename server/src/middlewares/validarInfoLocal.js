import {
    crearRequisitosTelefono,
    validarHoras,
    obtenerError
} from "../utils/validacionUtilidades.js";

// Forma del body antes del controlador: dirección y teléfono
// como texto válido y las 4 horas con formato, que el cierre
// sea mayor que la apertura lo revisa el servicio
export const validarInfoLocal = (req, res, next) => {
    const {
        direccion,
        telefono,
        hora_apertura_semana,
        hora_cierre_semana,
        hora_apertura_finde,
        hora_cierre_finde
    } = req.body;

    const infoHoras = [
        {
            hora: hora_apertura_semana,
            campo: "La hora de apertura de la semana"
        },
        {
            hora: hora_cierre_semana,
            campo: "La hora de cierre de la semana"
        },
        {
            hora: hora_apertura_finde,
            campo: "La hora de apertura del fin de semana"
        },
        {
            hora: hora_cierre_finde,
            campo: "La hora de cierre del fin de semana"
        },
    ];

    if (typeof direccion !== "string") {
        return res.status(400).json({
            error: "La dirección debe ser un texto."
        });
    }

    const requisitosDireccion = [
        {
            condicion: direccion.trim().length > 0,
            mensaje: "La dirección es obligatoria."
        },
        {
            condicion: direccion.length >= 5 && direccion.length <= 100,
            mensaje: "La dirección debe tener entre 5 y 100 caracteres."
        },
        {
            condicion: /^[A-Za-zÁÉÍÓÚáéíóúÑñ0-9\s#\-.,]+$/.test(direccion),
            mensaje:
                "La dirección solo puede tener letras, " +
                "números, espacios y # - . ,"
        },
    ];

    const errorDireccion = obtenerError(requisitosDireccion);

    if (errorDireccion) {
        return res.status(400).json({
            error: errorDireccion
        });
    }

    if (typeof telefono !== "string") {
        return res.status(400).json({
            error: "El número de teléfono debe ser un texto."
        });
    }

    const requisitosTelefono = crearRequisitosTelefono(telefono);

    const errorTelefono = obtenerError(requisitosTelefono);

    if (errorTelefono) {
        return res.status(400).json({
            error: errorTelefono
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
