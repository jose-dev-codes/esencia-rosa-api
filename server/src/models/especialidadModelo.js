// Importa el pool de conexiones a PostgreSQL.
import pool from "../config/db.js";

// Crea una especialidad para un especialista.
export const crearEspecialidad = async (idUsuario, idServicio) => {
    const resultado = await pool.query(
        `
        INSERT INTO especialista_servicios (
            id_usuario,
            id_servicio
        )
        VALUES ($1, $2)
        RETURNING
            id_usuario,
            id_servicio;
        `,
        [idUsuario, idServicio]
    );

    return resultado.rows[0];
};

// Elimina una especialidad de un especialista.
export const eliminarEspecialidad = async (idUsuario, idServicio) => {
    const resultado = await pool.query(
        `
        DELETE FROM especialista_servicios
        WHERE id_usuario = $1
            AND id_servicio = $2;
        `,
        [idUsuario, idServicio]
    );

    return resultado.rowCount;
};

// Cuenta cuántas especialidades tiene un especialista.
export const contarEspecialidades = async (idUsuario) => {
    const resultado = await pool.query(
        `
        SELECT COUNT(*) AS total
        FROM especialista_servicios
        WHERE id_usuario = $1;
        `,
        [idUsuario]
    );

    return Number(resultado.rows[0].total);
};
