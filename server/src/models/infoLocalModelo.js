// Importa el pool de conexiones a PostgreSQL.
import pool from "../config/db.js";

// Trae la primera y única fila de info_local con LIMIT 1,
// si todavía no se ha creado devuelve null
export const obtenerInfoLocal = async () => {
    const resultado = await pool.query(
        `
        SELECT
            id_info,
            direccion,
            telefono,
            hora_apertura_semana,
            hora_cierre_semana,
            hora_apertura_finde,
            hora_cierre_finde
        FROM info_local
        ORDER BY id_info ASC
        LIMIT 1
        `
    );

    return resultado.rows[0] || null;
};

// Primero busca la fila existente: si está, la actualiza por su
// id_info y si no, inserta la primera, para que quede una sola
export const crearOActualizarInfoLocal = async (datos) => {
    const {
        direccion,
        telefono,
        hora_apertura_semana,
        hora_cierre_semana,
        hora_apertura_finde,
        hora_cierre_finde
    } = datos;

    const existente = await obtenerInfoLocal();

    if (existente) {
        const resultado = await pool.query(
            `
            UPDATE info_local
            SET direccion = $1,
                telefono = $2,
                hora_apertura_semana = $3,
                hora_cierre_semana = $4,
                hora_apertura_finde = $5,
                hora_cierre_finde = $6
            WHERE id_info = $7
            RETURNING
                id_info,
                direccion,
                telefono,
                hora_apertura_semana,
                hora_cierre_semana,
                hora_apertura_finde,
                hora_cierre_finde;
            `,
            [
                direccion,
                telefono,
                hora_apertura_semana,
                hora_cierre_semana,
                hora_apertura_finde,
                hora_cierre_finde,
                existente.id_info
            ]
        );

        return resultado.rows[0]
    }

    const resultado = await pool.query(
        `
        INSERT INTO info_local (
            direccion,
            telefono,
            hora_apertura_semana,
            hora_cierre_semana,
            hora_apertura_finde,
            hora_cierre_finde
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING
            id_info,
            direccion,
            telefono,
            hora_apertura_semana,
            hora_cierre_semana,
            hora_apertura_finde,
            hora_cierre_finde;
        `,
        [
            direccion,
            telefono,
            hora_apertura_semana,
            hora_cierre_semana,
            hora_apertura_finde,
            hora_cierre_finde
        ]
    );

    return resultado.rows[0];
};
