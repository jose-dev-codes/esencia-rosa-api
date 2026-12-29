import * as usuarioServicio from "../services/usuarioServicio.js";

const responderUsuario = (res, resultado) => {
    if (resultado.usuarioNoEncontrado) {
        return res.status(404).json({ error: "Usuario no encontrado." });
    }

    if (!resultado.exito) {
        return res.status(400).json({ error: resultado.error });
    }

    res.json(resultado.usuario);
};

// Registra un nuevo usuario.
export const registrarUsuario = async (req, res) => {
    try {
        const resultado = await usuarioServicio.registrarUsuario(
            req.body, req.usuario
        );

        if (resultado.servicioNoEncontrado) {
            return res.status(404).json({
                error: "Servicio no encontrado."
            });
        }

        if (!resultado.exito) {
            return res.status(400).json({
                error: resultado.error
            });
        }

        return res.status(201).json(resultado);

    } catch (error) {
        console.error("Error al registrar el usuario:", error);

        res.status(500).json({
            error: "Error al registrar el usuario."
        });
    }
};

// Actualiza los datos de un usuario.
export const actualizarUsuario = async (req, res) => {
    try {
        const resultado = await usuarioServicio.actualizarUsuario(
            Number(req.params.id), req.body
        );

        if (resultado.noEncontrado) {
            return res.status(404).json({
                error: "Usuario no encontrado."
            });
        }

        if (!resultado.exito) {
            return res.status(400).json({
                error: resultado.error
            });
        }

        return res.status(200).json(resultado);

    } catch (error) {
        res.status(500).json({
            error: "Error al actualizar el usuario."
        });
    }
};

// Consulta un usuario mediante su identificador.
export const consultarUsuarioPorId = async (req, res) => {
    try {
        const resultado = await usuarioServicio.consultarUsuarioPorId(
            Number(req.params.id)
        );

        if (resultado.noEncontrado) {
            return res.status(404).json({
                error: "Usuario no encontrado."
            });
        }

        return res.status(200).json(resultado);

    } catch (error) {
        res.status(500).json({
            error: "Error al consultar el usuario."
        });
    }
};

// Obtiene todos los usuarios registrados.
export const listarUsuarios = async (req, res) => {
    try {
        const { rol, estado } = req.query;

        const resultado = await usuarioServicio.listarUsuarios(rol, estado);

        return res.status(200).json(resultado);

    } catch (error) {
        res.status(500).json({
            error: "Error al consultar los usuarios."
        });
    }
};

// Obtiene el perfil del usuario autenticado.
export const obtenerPerfil = async (req, res) => {
    try {
        const resultado = await usuarioServicio.consultarUsuarioPorId(
            Number(req.usuario.id)
        );

        if (resultado.noEncontrado) {
            return res.status(404).json({
                error: "Usuario no encontrado."
            });
        }

        return res.status(200).json(resultado);

    } catch (error) {
        res.status(500).json({
            error: "Error al obtener el perfil."
        });
    }
};

// Cuenta usuarios en estado activo
export const contarUsuariosActivos = async (req, res) => {
    try {
        const resultado = await usuarioServicio.contarUsuariosActivos();

        res.json(resultado.conteo);

    } catch (error) {
        console.error("Error al contar usuarios.", error);
        res.status(500).json({
            error: "Error al contar usuarios."
        });
    }
};

// Elimina un usuario mediante su identificador.
export const eliminarUsuario = async (req, res) => {
    try {
        const resultado = await usuarioServicio.eliminarUsuario(
            Number(req.params.id)
        );

        if (resultado.noEncontrado) {
            return res.status(404).json({
                error: "Usuario no encontrado."
            });
        }

        if (!resultado.exito) {
            return res.status(400).json({
                error: resultado.error
            });
        }

        return res.status(200).json({
            exito: resultado.exito,
            mensaje: "Usuario eliminado correctamente."
        });

    } catch (error) {
        res.status(500).json({
            error: "Error al eliminar el usuario."
        });
    }
};

// Actualiza la contraseña de un usuario.
export const actualizarContrasena = async (req, res) => {
    try {
        const resultado = await usuarioServicio.actualizarContrasena(
            Number(req.params.id), req.body.contrasena
        );

        if (resultado.noEncontrado) {
            return res.status(404).json({
                error: "Usuario no encontrado."
            });
        }

        return res.status(200).json({
            exito: resultado.exito,
            mensaje: "Contraseña actualizada correctamente."
        });

    } catch (error) {
        res.status(500).json({
            error: "Error al actualizar la contraseña."
        });
    }
};

export const habilitarUsuario = async (req, res) => {
    try {
        const rolEjecutor = req.usuario.rol;
        const idUsuario = Number(req.params.id);

        const resultado = await usuarioServicio.habilitarUsuario(
            idUsuario, rolEjecutor
        );

        responderUsuario(res, resultado);

    } catch (error) {
        console.error("Error al habilitar el usuario.", error);
        res.status(500).json({
            error: "Error al habilitar el usuario."
        });
    }
};

export const inhabilitarUsuario = async (req, res) => {
    try {
        const rolEjecutor = req.usuario.rol;
        const idUsuario = Number(req.params.id);

        const resultado = await usuarioServicio.inhabilitarUsuario(
            idUsuario, rolEjecutor
        );

        responderUsuario(res, resultado);

    } catch (error) {
        console.error("Error al inhabilitar el usuario.", error);
        res.status(500).json({
            error: "Error al inhabilitar el usuario."
        });
    }
};
