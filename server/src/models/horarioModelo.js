// Importa el pool de conexiones a PostgreSQL.
import pool from "../config/db.js";

// Busca el horario de un especialista para un día de la semana.
// dia_semana estándar ISO: 1 = Lunes, 7 = Domingo.
export const buscarHorarioPorEspecialistaYDia = async (
    id_especialista, dia_semana
) => {
    const resultado = await pool.query(
        `
        SELECT
            id_horario,
            id_usuario,
            dia_semana,
            hora_inicio,
            hora_fin
        FROM horarios_especialistas
        WHERE id_usuario = $1 AND dia_semana = $2
        `,
        [id_especialista, dia_semana]
    );

    return resultado.rows[0] || null;
};

// Lista todos los horarios de un especialista, de Lunes a Domingo.
export const listarHorariosPorEspecialista = async (idEspecialista) => {
    const resultado = await pool.query(
        `
        SELECT
            id_horario,
            id_usuario,
            dia_semana,
            hora_inicio,
            hora_fin
        FROM horarios_especialistas
        WHERE id_usuario = $1
        ORDER BY dia_semana ASC
        `,
        [idEspecialista]
    );

    return resultado.rows;
};

// Inserta el horario y si ya existe uno para ese especialista y día,
// el ON CONFLICT actualiza solo hora_inicio y hora_fin
export const crearOActualizarHorario = async (datos) => {
    const { id_especialista, dia_semana, hora_inicio, hora_fin } = datos;

    const resultado = await pool.query(
        `
        INSERT INTO horarios_especialistas (
            id_usuario,
            dia_semana,
            hora_inicio,
            hora_fin
        )
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (id_usuario, dia_semana)
        DO UPDATE SET
            hora_inicio = EXCLUDED.hora_inicio,
            hora_fin =  EXCLUDED.hora_fin
        RETURNING
            id_horario,
            id_usuario,
            dia_semana,
            hora_inicio,
            hora_fin
        `,
        [id_especialista, dia_semana, hora_inicio, hora_fin]
    );

    return resultado.rows[0];
};

// Borra el horario de ese día y lo devuelve con RETURNING,
// si no existía devuelve null y el servicio avisa el error
export const eliminarHorario = async (idEspecialista, diaSemana) => {
    const resultado = await pool.query(
        `
        DELETE FROM horarios_especialistas
        WHERE id_usuario = $1 AND dia_semana = $2
        RETURNING
            id_horario,
            id_usuario,
            dia_semana,
            hora_inicio,
            hora_fin;
        `,
        [idEspecialista, diaSemana]
    );

    return resultado.rows[0] || null;
};
