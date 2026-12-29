import * as especialidadModelo from "../models/especialidadModelo.js";
import * as servicioModelo from "../models/servicioModelo.js";
import { buscarUsuarioPorId } from "../models/usuarioModelo.js";

// Valida que el usuario exista y sea especialista.
const validarEspecialista = async (idUsuario) => {
    const usuario = await buscarUsuarioPorId(idUsuario);

    if (!usuario) {
        return {
            exito: false,
            usuarioNoEncontrado: true
        };
    }

    if (usuario.rol !== "especialista" && usuario.rol !== "admin") {
        return {
            exito: false,
            error: "Solo un especialista puede tener especialidades."
        };
    }

    return {
        exito: true,
        usuario
    };
};

// Valida que el servicio pueda ser especialidad.
const validarServicio = async (idServicio) => {
    const servicio = await servicioModelo.buscarServicioPorId(idServicio);

    if (!servicio) {
        return {
            exito: false,
            servicioNoEncontrado: true
        };
    }

    if (servicio.estado !== "activo") {
        return {
            exito: false,
            error: "El servicio no está activo."
        };
    }

    return {
        exito: true,
        servicio
    };
};

// Valida las especialidades antes de registrar al especialista.
export const validarEspecialidades = async (idsServicios) => {
    for (const idServicio of idsServicios) {
        const validacion = await validarServicio(idServicio);

        if (!validacion.exito) return validacion;
    }

    return {
        exito: true
    };
};

// Crea las especialidades de un especialista ya registrado.
export const crearEspecialidades = async (idUsuario, idsServicios) => {
    for (const idServicio of idsServicios) {
        await especialidadModelo.crearEspecialidad(idUsuario, idServicio);
    }
};

// Crea especialidades desde el panel.
export const crearEspecialidadesPanel = async (idUsuario, idsServicios) => {
    const validacionEspecialista = await validarEspecialista(idUsuario);

    if (!validacionEspecialista.exito) return validacionEspecialista;

    const validacionServicios = await validarEspecialidades(idsServicios);

    if (!validacionServicios.exito) return validacionServicios;

    for (const idServicio of idsServicios) {
        const yaTieneEspecialidad =
            await servicioModelo.verificarEspecialistaHaceServicio(
                idUsuario, idServicio
            );

        if (yaTieneEspecialidad) {
            return {
                exito: false,
                error: "El especialista ya tiene esta especialidad."
            };
        }
    }

    const especialidades = [];

    for (const idServicio of idsServicios) {
        const especialidad = await especialidadModelo.crearEspecialidad(
            idUsuario, idServicio
        );

        especialidades.push(especialidad);
    }

    return {
        exito: true,
        especialidades
    };
};

// Elimina una especialidad desde el panel.
export const eliminarEspecialidad = async (idUsuario, idServicio) => {
    const validacionEspecialista = await validarEspecialista(idUsuario);

    if (!validacionEspecialista.exito) return validacionEspecialista;

    const tieneEspecialidad =
        await servicioModelo.verificarEspecialistaHaceServicio(
            idUsuario, idServicio
        );

    if (!tieneEspecialidad) {
        return {
            exito: false,
            error: "El especialista no tiene esta especialidad."
        };
    }

    const totalEspecialidades =
        await especialidadModelo.contarEspecialidades(idUsuario);

    if (totalEspecialidades <= 1) {
        return {
            exito: false,
            error: "El especialista debe tener al menos una especialidad."
        };
    }

    await especialidadModelo.eliminarEspecialidad(idUsuario, idServicio);

    return {
        exito: true
    };
};

// Cuenta especialidades para validar antes de eliminar al usuario.
export const contarEspecialidades = (idUsuario) => {
    return especialidadModelo.contarEspecialidades(idUsuario);
};
