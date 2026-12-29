import * as especialidadServicio from "../services/especialidadServicio.js";

const responderErrorEspecialidad = (res, resultado) => {
    if (resultado.usuarioNoEncontrado) {
        return res.status(404).json({
            error: "Usuario no encontrado."
        });
    }

    if (resultado.servicioNoEncontrado) {
        return res.status(404).json({
            error: "Servicio no encontrado."
        });
    }

    if (!resultado.exito) {
        return res.status(400).json({ error: resultado.error });
    }
};

// Crea especialidades desde el panel, solo admin.
export const crearEspecialidades = async (req, res) => {
    try {
        const { id_usuario, especialidades } = req.body;

        const resultado = await especialidadServicio.crearEspecialidadesPanel(
            id_usuario, especialidades
        );

        if (!resultado.exito) {
            return responderErrorEspecialidad(res, resultado);
        }

        res.status(201).json(resultado.especialidades);

    } catch (error) {
        console.error("Error al crear las especialidades.", error);
        res.status(500).json({
            error: "Error al crear las especialidades."
        });
    }
};

// Elimina una especialidad desde el panel, solo admin.
export const eliminarEspecialidad = async (req, res) => {
    try {
        const idUsuario = Number(req.query.idUsuario);
        const idServicio = Number(req.query.idServicio);

        const resultado = await especialidadServicio.eliminarEspecialidad(
            idUsuario, idServicio
        );

        if (!resultado.exito) {
            return responderErrorEspecialidad(res, resultado);
        }

        res.json({
            exito: true,
            mensaje: "Especialidad eliminada correctamente."
        });

    } catch (error) {
        console.error("Error al eliminar la especialidad.", error);
        res.status(500).json({
            error: "Error al eliminar la especialidad."
        });
    }
};
