import { Router } from "express";
import * as infoLocalControlador from "../controllers/infoLocalControlador.js";
import { verificarAutenticacion } from "../middlewares/authMiddleware.js";
import { verificarAdministrador } from "../middlewares/verificarAdministrador.js";
import { validarInfoLocal } from "../middlewares/validarInfoLocal.js";

const router = Router();

// Exige sesión, cualquier rol puede ver la info del local
router.get(
    "/",
    verificarAutenticacion,
    infoLocalControlador.obtenerInfoLocal
);

// Solo admin, valida dirección, teléfono y horas de semana y finde
// antes de guardar o actualizar la info del local
router.post(
    "/",
    verificarAutenticacion,
    verificarAdministrador,
    validarInfoLocal,
    infoLocalControlador.crearOActualizarInfoLocal
);

export default router;
