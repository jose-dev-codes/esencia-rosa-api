import { esQueryEnteraPositiva, obtenerError } from "../utils/validacionUtilidades.js";

// Revisa el formato de la lista de especialidades.
export const validarListaEspecialidades = (req, res, next, esPanel) => {
    const { rol, id_usuario, especialidades } = req.body;

    if (!esPanel && rol !== "especialista" && rol !== "admin") {
        return next();
    }

    if (!Array.isArray(especialidades)) {
        return res.status(400).json({
            error: "Las especialidades deben ser una lista."
        });
    }

    const requisitosEspecialidades = [
        ...(esPanel ? [
            {
                condicion: Number.isInteger(id_usuario) && id_usuario > 0,
                mensaje: "El especialista debe ser un número entero."
            }
        ] : []),
        {
            condicion: especialidades.length > 0,
            mensaje: "La especialidad es obligatoria."
        },
        {
            condicion:
                especialidades.every(idServicio =>
                    Number.isInteger(idServicio) && idServicio > 0
                ),
            mensaje: "Cada especialidad debe ser un número entero."
        },
        {
            condicion: new Set(especialidades).size === especialidades.length,
            mensaje: "No se puede repetir la misma especialidad."
        }
    ];

    const errorEspecialidades = obtenerError(requisitosEspecialidades);

    if (errorEspecialidades) {
        return res.status(400).json({
            error: errorEspecialidades
        });
    }

    next();
};

// Registro: solo exige lista si el rol es especialista o admin.
export const validarEspecialidades = (req, res, next) => {
    validarListaEspecialidades(req, res, next, false);
};

// Panel: siempre exige especialista y lista.
export const validarEspecialidadesPanel = (req, res, next) => {
    validarListaEspecialidades(req, res, next, true);
};

// Revisa el formato al eliminar una especialidad por query.
export const validarEliminacionEspecialidad = (req, res, next) => {
    const { idUsuario, idServicio } = req.query;

    const requisitosEliminarEspecialidad = [
        {
            condicion: esQueryEnteraPositiva(idUsuario),
            mensaje: "El especialista debe ser un número entero."
        },
        {
            condicion: esQueryEnteraPositiva(idServicio),
            mensaje: "La especialidad debe ser un número entero."
        }
    ];

    const errorEliminarEspecialidad = obtenerError(requisitosEliminarEspecialidad);

    if (errorEliminarEspecialidad) {
        return res.status(400).json({
            error: errorEliminarEspecialidad
        });
    }

    next();
};
