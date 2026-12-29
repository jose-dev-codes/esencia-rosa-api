// Importa todas las operaciones de acceso a datos del model de usuarios.
import * as usuarioModelo from "../models/usuarioModelo.js";

import * as especialidadServicio from "./especialidadServicio.js";

import bcrypt from "bcryptjs";
import { obtenerFechaActual } from "../utils/validacionUtilidades.js";

// Valida que el usuario exista y esté activo.
const validarUsuario = async (idUsuario, rolEjecutor) => {
    const usuario = await usuarioModelo.buscarUsuarioPorId(idUsuario);

    if (!usuario) {
        return {
            exito: false,
            usuarioNoEncontrado: true
        };
    }

    if (
        usuario.estado !== "activo" &&
        (rolEjecutor === "cliente" || rolEjecutor === "especialista")) {
        return {
            exito: false,
            error: "El usuario no está activo."
        };
    }

    return {
        exito: true,
        usuario
    };
};

// Busca un usuario mediante su correo electrónico.
export const consultarUsuarioPorCorreo = (correo) => {
    return usuarioModelo.obtenerUsuarioPorCorreo(correo);
};

// Registra un nuevo usuario.
export const registrarUsuario = async (datos, usuarioActual = null) => {
    const esEspecialistaOAdmin =
        datos.rol === "especialista" || datos.rol === "admin";

    if (esEspecialistaOAdmin && usuarioActual?.rol !== 'admin') {
        return {
            exito: false,
            error: "Solo un administrador puede registrar a un especialista."
        };
    }

    if (!datos.rol) datos.rol = 'cliente';

    const usuarioExistente = await usuarioModelo.obtenerUsuarioPorCorreo(
        datos.correo
    );

    if (usuarioExistente) {
        return {
            exito: false,
            error: "El correo ya está registrado."
        };
    }

    const fechaActual = obtenerFechaActual();

    if (datos.fecha_nacimiento && datos.fecha_nacimiento > fechaActual) {
        return {
            exito: false,
            error: "La fecha de nacimiento no puede ser futura."
        };
    }

    if (esEspecialistaOAdmin) {
        const validacionEspecialidades =
            await especialidadServicio.validarEspecialidades(
                datos.especialidades
            );

        if (!validacionEspecialidades.exito) return validacionEspecialidades;
    }

    const contrasenaHasheada = await bcrypt.hash(datos.contrasena, 10);

    const datosConHash = {
        ...datos,
        contrasena: contrasenaHasheada
    };

    const usuario = await usuarioModelo.crearUsuario(datosConHash);

    if (esEspecialistaOAdmin) {
        await especialidadServicio.crearEspecialidades(
            usuario.id_usuario, datos.especialidades
        );
    }

    return {
        exito: true,
        usuario
    };
};

// Consulta un usuario mediante su identificador.
export const consultarUsuarioPorId = async (id) => {
    const usuario = await usuarioModelo.buscarUsuarioPorId(id);

    if (!usuario) {
        return {
            exito: false,
            noEncontrado: true
        };
    }

    return {
        exito: true,
        usuario
    };
};

// Obtiene todos los usuarios registrados.
export const listarUsuarios = async (rol, estado) => {
    const usuarios = await usuarioModelo.listarUsuarios(rol, estado);

    return {
        exito: true,
        usuarios
    };
};

// Cuenta los usuarios activos
export const contarUsuariosActivos = async () => {
    const conteo = await usuarioModelo.contarUsuariosActivos();

    return {
        exito: true,
        conteo
    };
};

// Actualiza los datos de un usuario.
export const actualizarUsuario = async (id, datos) => {
    const usuario = await usuarioModelo.buscarUsuarioPorId(id);

    if (!usuario) {
        return {
            exito: false,
            noEncontrado: true
        };
    }

    const fechaActual = obtenerFechaActual();

    if (datos.fecha_nacimiento && datos.fecha_nacimiento > fechaActual) {
        return {
            exito: false,
            error: "La fecha de nacimiento no puede ser futura."
        };
    }

    const usuarioExistente = await usuarioModelo.obtenerUsuarioPorCorreo(
        datos.correo
    );

    if (usuarioExistente && usuarioExistente.id_usuario !== Number(id)) {
        return {
            exito: false,
            error: "Este correo ya está registrado."
        };
    }


    const usuarioActualizado = await usuarioModelo.actualizarUsuario(id, datos);

    return {
        exito: true,
        usuarioActualizado
    };
};

// Elimina un usuario mediante su identificador.
export const eliminarUsuario = async (id) => {
    const totalEspecialidades =
        await especialidadServicio.contarEspecialidades(id);

    if (totalEspecialidades > 0) {
        return {
            exito: false,
            error: "No se puede eliminar el usuario " +
                "porque tiene especialidades asignadas."
        };
    }

    const resultado = await usuarioModelo.eliminarUsuario(id);

    if (resultado === 0) {
        return {
            exito: false,
            noEncontrado: true
        };
    }

    return {
        exito: true
    };
};

// Hashea y actualiza la contraseña de un usuario.
export const actualizarContrasena = async (id, contrasena) => {
    const contrasenaHasheada = await bcrypt.hash(contrasena, 10);

    const resultado = await usuarioModelo.actualizarContrasena(
        id, contrasenaHasheada
    );

    if (resultado === 0) {
        return {
            exito: false,
            noEncontrado: true
        };
    }

    return {
        exito: true
    };
};

// Habilita un usuario, lo vuelve a dejar en 'activo'.
export const habilitarUsuario = async (idUsuario, rolEjecutor) => {
    const validacionUsuario = await validarUsuario(idUsuario, rolEjecutor);

    if (!validacionUsuario.exito) return validacionUsuario;

    if (validacionUsuario.usuario.estado === 'activo') {
        return {
            exito: false,
            error: "El usuario ya está activo."
        };
    }

    const usuario = await usuarioModelo.habilitarUsuario(idUsuario);

    return {
        exito: true,
        usuario
    };
};

// Inhabilita un usuario, lo deja en 'inactivo'.
export const inhabilitarUsuario = async (idUsuario, rolEjecutor) => {
    const validacionUsuario = await validarUsuario(idUsuario, rolEjecutor);

    if (!validacionUsuario.exito) return validacionUsuario;

    if (validacionUsuario.usuario.estado === 'inactivo') {
        return {
            exito: false,
            error: "El usuario ya está inactivo."
        };
    }

    const usuario = await usuarioModelo.inhabilitarUsuario(idUsuario);

    return {
        exito: true,
        usuario
    };
};
