import { Router } from "express";
import * as especialidadControlador from "../controllers/especialidadControlador.js";
import { verificarAutenticacion } from "../middlewares/authMiddleware.js";
import { verificarAdministrador } from "../middlewares/verificarAdministrador.js";
import {
    validarEliminacionEspecialidad,
    validarEspecialidadesPanel
} from "../middlewares/validarEspecialidad.js";

const router = Router();

// Solo admin, valida especialista y lista antes de crear especialidades
router.post(
    "/",
    verificarAutenticacion,
    verificarAdministrador,
    validarEspecialidadesPanel,
    especialidadControlador.crearEspecialidades
);

// Solo admin, valida especialista y servicio antes de eliminar
router.delete(
    "/",
    verificarAutenticacion,
    verificarAdministrador,
    validarEliminacionEspecialidad,
    especialidadControlador.eliminarEspecialidad
);

export default router;
