import * as infoLocalModelo from "../models/infoLocalModelo.js";
import { horaAMinutos } from "../utils/tiempoUtilidades.js";

// Sin reglas que aplicar: devuelve la única info registrada
// o vacía si todavía no se ha creado
export const obtenerInfoLocal = async () => {
    const info = await infoLocalModelo.obtenerInfoLocal();
    return {
        exito: true,
        info
    };
};

// Regla de horas: el cierre debe ser mayor que la apertura,
// tanto en semana como en finde, antes de guardar
export const crearOActualizarInfoLocal = async (datos) => {
    const {
        hora_apertura_semana,
        hora_cierre_semana,
        hora_apertura_finde,
        hora_cierre_finde
    } = datos;

    const minAperturaSemana = horaAMinutos(hora_apertura_semana);
    const minCierreSemana = horaAMinutos(hora_cierre_semana);
    const minAperturaFinde = horaAMinutos(hora_apertura_finde);
    const minCierreFinde = horaAMinutos(hora_cierre_finde);

    if (minCierreSemana <= minAperturaSemana) {
        return {
            exito: false,
            error:
                "La hora de cierre de la semana " +
                "debe ser mayor que la de apertura."
        };
    }

    if (minCierreFinde <= minAperturaFinde) {
        return {
            exito: false,
            error:
                "La hora de cierre del fin de semana " +
                "debe ser mayor que la de apertura."
        };
    }

    const info = await infoLocalModelo.crearOActualizarInfoLocal(datos);

    return {
        exito: true,
        info
    };
};
