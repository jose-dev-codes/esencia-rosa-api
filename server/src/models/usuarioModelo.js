// Importa el pool de conexiones para realizar consultas a PostgreSQL.
import pool from "../config/db.js";

// Busca un usuario mediante su correo electrónico.
export const obtenerUsuarioPorCorreo = async (correo) => {
    const resultado = await pool.query(
        `
        SELECT
            id_usuario,
            nombres,
            apellidos,
            correo,
            contrasena,
            numero_telefono,
            fecha_nacimiento,
            rol,
            estado
        FROM usuarios
        WHERE LOWER(correo) = LOWER($1)
        `,
        [correo]
    );

    return resultado.rows[0] || null;
};

// Crea un nuevo usuario y devuelve sus datos sin incluir la contraseña.
export const crearUsuario = async (datos) => {
    const {
        nombres,
        apellidos,
        correo,
        contrasena,
        numero_telefono,
        fecha_nacimiento,
        rol = 'cliente'
    } = datos;

    const resultado = await pool.query(
        `
        INSERT INTO usuarios (
            nombres,
            apellidos,
            correo,
            contrasena,
            numero_telefono,
            fecha_nacimiento,
            rol
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING
            id_usuario,
            nombres,
            apellidos,
            correo,
            numero_telefono,
            fecha_nacimiento,
            rol,
            estado;
        `,
        [
            nombres,
            apellidos,
            correo,
            contrasena,
            numero_telefono,
            fecha_nacimiento,
            rol
        ]
    );

    return resultado.rows[0];
};

// Actualiza los datos de un usuario según su identificador.
export const actualizarUsuario = async (id, datos) => {
    const {
        nombres,
        apellidos,
        correo,
        numero_telefono,
        fecha_nacimiento
    } = datos;

    const resultado = await pool.query(
        `
        UPDATE usuarios
        SET nombres = $1,
            apellidos = $2,
            correo = $3,
            numero_telefono = $4,
            fecha_nacimiento = $5
        WHERE id_usuario = $6
        RETURNING
            id_usuario,
            nombres,
            apellidos,
            correo,
            numero_telefono,
            fecha_nacimiento,
            rol,
            estado;
        `,
        [nombres, apellidos, correo, numero_telefono, fecha_nacimiento, id]
    );

    return resultado.rows[0] || null;
};

// Busca un usuario mediante su identificador.
export const buscarUsuarioPorId = async (id) => {
    const resultado = await pool.query(
        `
        SELECT
            id_usuario,
            nombres,
            apellidos,
            correo,
            numero_telefono,
            fecha_nacimiento,
            rol,
            estado
        FROM usuarios
        WHERE id_usuario = $1;
        `,
        [id]
    );

    return resultado.rows[0] || null;
};

// Obtiene todos los usuarios registrados.
export const listarUsuarios = async (rol, estado) => {
    const resultado = await pool.query(
        `
        SELECT
            id_usuario,
            nombres,
            apellidos,
            correo,
            numero_telefono,
            fecha_nacimiento,
            rol,
            estado
        FROM usuarios
        WHERE (
            $1::text IS NULL
            OR rol = $1
            OR ($1 = 'especialista' AND rol = 'admin')
        )
        AND ($2::text IS NULL OR estado = $2)
        ORDER BY nombres;
        `,
        [rol || null, estado || null]
    );

    return resultado.rows;
};

export const contarUsuariosActivos = async () => {
    const resultado = await pool.query(
        `
        SELECT
            COUNT(*) FILTER (WHERE estado = 'activo') AS total_activos,
            COUNT(*) FILTER (
                WHERE estado = 'activo'
                    AND rol IN ('especialista', 'admin')
            ) AS especialistas_activos,
            COUNT(*) FILTER (
                WHERE estado = 'activo'
                    AND rol = 'cliente'
            ) AS clientes_activos
        FROM usuarios;
        `
    );

    return resultado.rows[0];
};

// Elimina un usuario de la base de datos mediante su identificador.
export const eliminarUsuario = async (id) => {
    const resultado = await pool.query(
        `
        DELETE FROM usuarios
        WHERE id_usuario = $1;
        `,
        [id]
    );

    return resultado.rowCount;
};

// Actualiza la contraseña de un usuario mediante su identificador.
export const actualizarContrasena = async (id, contrasena) => {
    const resultado = await pool.query(
        `
        UPDATE usuarios
        SET contrasena = $1
        WHERE id_usuario = $2;
        `,
        [contrasena, id]
    );

    return resultado.rowCount;
};

export const habilitarUsuario = async (idUsuario) => {
    const resultado = await pool.query(
        `
        UPDATE usuarios
        SET estado = 'activo'
        WHERE id_usuario = $1
        RETURNING
            id_usuario,
            nombres,
            apellidos,
            correo,
            numero_telefono,
            fecha_nacimiento,
            rol,
            estado;
        `,
        [idUsuario]
    );

    return resultado.rows[0] || null;
};

export const inhabilitarUsuario = async (idUsuario) => {
    const resultado = await pool.query(
        `
        UPDATE usuarios
        SET estado = 'inactivo'
        WHERE id_usuario = $1
        RETURNING
            id_usuario,
            nombres,
            apellidos,
            correo,
            numero_telefono,
            fecha_nacimiento,
            rol,
            estado;
        `,
        [idUsuario]
    );

    return resultado.rows[0] || null;
};
