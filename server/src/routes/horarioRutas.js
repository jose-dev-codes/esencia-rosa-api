import { Router } from "express";
import * as horarioControlador from "../controllers/horarioControlador.js";
import { verificarAutenticacion } from "../middlewares/authMiddleware.js";
import { verificarAdministrador } from "../middlewares/verificarAdministrador.js";
import {
    validarEliminarHorario,
    validarHorario,
    validarListarHorarios
} from "../middlewares/validarHorario.js";

const router = Router();

// Exige sesión y valida el id del especialista antes de listar sus horarios
router.get(
    "/",
    verificarAutenticacion,
    validarListarHorarios,
    horarioControlador.listarHorariosPorEspecialista
);

// Solo admin, valida especialista, día y horas
// antes de crear o actualizar el horario
router.post(
    "/",
    verificarAutenticacion,
    verificarAdministrador,
    validarHorario,
    horarioControlador.crearOActualizarHorario
);

// Solo admin, valida especialista y día antes de eliminar ese horario
router.delete(
    "/",
    verificarAutenticacion,
    verificarAdministrador,
    validarEliminarHorario,
    horarioControlador.eliminarHorario
);

export default router;
