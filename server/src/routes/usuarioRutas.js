import * as usuarioControlador from "../controllers/usuarioControlador.js";

// Importa el enrutador de Express.
import { Router } from "express";

import {
    verificarAutenticacion,
    verificarAutenticacionOpcional
} from "../middlewares/authMiddleware.js";
import { verificarPropietario } from "../middlewares/verificarPropietario.js";
import { verificarAdministrador } from "../middlewares/verificarAdministrador.js";
import { validarUsuario, validarContrasena } from "../middlewares/validarUsuario.js";
import { validarEspecialidades } from "../middlewares/validarEspecialidad.js";

// Crea el enrutador de usuarios.
const router = Router();

// Registra un nuevo usuario.
router.post(
    "/",
    verificarAutenticacionOpcional,
    validarUsuario,
    validarContrasena,
    validarEspecialidades,
    usuarioControlador.registrarUsuario
);

// Obtiene todos los usuarios registrados.
router.get(
    "/",
    verificarAutenticacion,
    verificarAdministrador,
    usuarioControlador.listarUsuarios
);

// Obtiene el perfil del usuario autenticado.
router.get(
    "/perfil",
    verificarAutenticacion,
    usuarioControlador.obtenerPerfil
);

// Obtiene el conteo de usuarios activos
router.get(
    "/conteo-activos",
    verificarAutenticacion,
    verificarAdministrador,
    usuarioControlador.contarUsuariosActivos
);

// Consulta un usuario mediante su identificador.
router.get(
    "/:id",
    verificarAutenticacion,
    verificarPropietario,
    usuarioControlador.consultarUsuarioPorId
);

// Actualiza los datos de un usuario.
router.put(
    "/:id",
    verificarAutenticacion,
    verificarPropietario,
    validarUsuario,
    usuarioControlador.actualizarUsuario
);

// Elimina un usuario mediante su identificador.
router.delete(
    "/:id",
    verificarAutenticacion,
    verificarPropietario,
    usuarioControlador.eliminarUsuario
);

// Actualiza la contraseña de un usuario.
router.patch(
    "/:id/contrasena",
    verificarAutenticacion,
    verificarPropietario,
    validarContrasena,
    usuarioControlador.actualizarContrasena
);

// Habilita un usuario, lo vuelve a dejar en 'activo'.
router.patch(
    "/:id/habilitar",
    verificarAutenticacion,
    verificarAdministrador,
    usuarioControlador.habilitarUsuario
);

// Inhabilita un usuario, lo deja en 'inactivo'.
router.patch(
    "/:id/inhabilitar",
    verificarAutenticacion,
    verificarAdministrador,
    usuarioControlador.inhabilitarUsuario
);

// Exporta las rutas de usuarios.
export default router;
