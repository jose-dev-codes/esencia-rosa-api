import * as horarioServicio from "../services/horarioServicio.js";

// Toma el id por query y rol e id del token, el servicio decide
// si puede verlos y aquí se responde 404, 400 o la lista
export const listarHorariosPorEspecialista = async (req, res) => {
    try {
        const idEspecialista = Number(req.query.idEspecialista);
        const rolEjecutor = req.usuario.rol;
        const idEjecutor = Number(req.usuario.id);

        const resultado = await horarioServicio.listarHorariosPorEspecialista(
            idEspecialista, rolEjecutor, idEjecutor
        );

        if (resultado.usuarioNoEncontrado) {
            return res.status(404).json({
                error: "Especialista no encontrado."
            });
        }

        if (!resultado.exito) {
            return res.status(400).json({
                error: resultado.error
            });
        }

        res.status(200).json(resultado.horarios);

    } catch (error) {
        console.error("Error al obtener horarios.", error);
        res.status(500).json({
            error: "Error al obtener los horarios."
        });
    }
};

// Recibe el body ya validado, el servicio crea o actualiza
// y aquí se responde 404, 400 o el horario guardado
export const crearOActualizarHorario = async (req, res) => {
    try {
        const resultado = await horarioServicio.crearOActualizarHorario(req.body);

        if (resultado.usuarioNoEncontrado) {
            return res.status(404).json({
                error: "Especialista no encontrado."
            });
        }

        if (!resultado.exito) {
            return res.status(400).json({
                error: resultado.error
            });
        }

        res.status(200).json(resultado.horario);

    } catch (error) {
        console.error("Error al guardar el horario.", error);
        res.status(500).json({
            error: "Error al guardar el horario."
        });
    }
};

// Toma especialista y día por query, el servicio elimina
// y aquí se responde 404, 400 o el horario eliminado
export const eliminarHorario = async (req, res) => {
    try {
        const idEspecialista = Number(req.query.idEspecialista);
        const diaSemana = Number(req.query.diaSemana);

        const resultado = await horarioServicio.eliminarHorario(
            idEspecialista, diaSemana
        );

        if (resultado.usuarioNoEncontrado) {
            return res.status(404).json({
                error: "Especialista no encontrado."
            });
        }

        if (!resultado.exito) {
            return res.status(400).json({
                error: resultado.error
            });
        }

        res.json(resultado.horario);

    } catch (error) {
        console.error("Error al eliminar horario.", error);
        res.status(500).json({
            error: "Error al eliminar horario."
        });
    }
};
