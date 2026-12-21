import * as infoLocalServicio from "../services/infoLocalServicio.js";

// Responde la info tal cual la trae el servicio, si aún no hay
// viene vacía y el front muestra el estado vacío, no es error
export const obtenerInfoLocal = async (req, res) => {
    try {
        const resultado = await infoLocalServicio.obtenerInfoLocal();
        res.status(200).json(resultado.info);
    } catch (error) {
        console.error("No se pudo obtener la información del local.", error);
        res.status(500).json({
            error: "No se pudo obtener la información del local."
        });
    }
};

// Recibe el body ya validado, el servicio guarda o actualiza
// y aquí se responde 400 si una regla falla o la info guardada
export const crearOActualizarInfoLocal = async (req, res) => {
    try {
        const resultado = await infoLocalServicio.crearOActualizarInfoLocal(req.body);

        if (!resultado.exito) {
            return res.status(400).json({
                error: resultado.error
            });
        }

        res.status(200).json(resultado.info);

    } catch (error) {
        console.error("No se pudo modificar la información del local.", error);
        res.status(500).json({
            error: "No se pudo modificar la información del local."
        });
    }
};
