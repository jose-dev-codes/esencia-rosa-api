// Devuelve el mensaje del primer requisito que no se cumple,
// o null si todos se cumplen, para responder un solo error
export const obtenerError = (requisitos) => {
    return requisitos.find(
        requisito => !requisito.condicion
    )?.mensaje ?? null;
};

// Date corre las fechas imposibles al mes siguiente, por eso se
// comparan año, mes y día contra los que venían en el texto
export const esFechaValida = (fecha) => {
    const [anio, mes, dia] = fecha.split("-").map(Number);

    const fechaObjeto = new Date(anio, mes - 1, dia);

    return (
        fechaObjeto.getFullYear() === anio &&
        fechaObjeto.getMonth() === mes - 1 &&
        fechaObjeto.getDate() === dia
    );
};

// Solo revisa el rango, hora de 0 a 23 y minutos de 0 a 59,
// el formato HH:MM lo revisa crearRequisitosHora
export const esHoraValida = (hora) => {
    const [horas, minutos] = hora.split(":").map(Number);

    return (
        horas >= 0 &&
        horas <= 23 &&
        minutos >= 0 &&
        minutos <= 59
    );
};

// Revisa las horas en orden y devuelve el primer error con el
// nombre de su campo, o null si todas están bien
export const validarHoras = (infoHoras) => {
    for(const infoHora of infoHoras) {
        if (typeof infoHora.hora !== "string") {
            return `${infoHora.campo} debe ser un texto.`
        }

        const requisitosHora = crearRequisitosHora(infoHora.hora, infoHora.campo);

        const errorHora = obtenerError(requisitosHora);

        if (errorHora) return errorHora;
    }

    return null;
};

// Requisitos de una hora: obligatoria, formato HH:MM y dentro
// del rango válido, con el nombre del campo en el mensaje
export const crearRequisitosHora = (hora, nombreCampo = "La hora") => {
    return [
        {
            condicion: hora.trim().length > 0,
            mensaje: `${nombreCampo} es obligatoria.`
        },
        {
            condicion: /^\d{2}:\d{2}$/.test(hora),
            mensaje: `${nombreCampo} debe tener el formato HH:MM.`
        },
        {
            condicion: esHoraValida(hora),
            mensaje: `${nombreCampo} no es válida.`
        }
    ];
};

// Requisitos de una fecha: obligatoria, formato AAAA-MM-DD y
// que exista en el calendario, con el nombre del campo en el mensaje
export const crearRequisitosFecha = (fecha, nombreCampo) => {
    return [
        {
            condicion: fecha.trim().length > 0,
            mensaje: `${nombreCampo} es obligatoria.`
        },
        {
            condicion: /^\d{4}-\d{2}-\d{2}$/.test(fecha),
            mensaje: `${nombreCampo} debe tener el formato AAAA-MM-DD.`
        },
        {
            condicion: esFechaValida(fecha),
            mensaje: `${nombreCampo} no es válida.`
        }
    ];
};

// Requisitos de nombres y apellidos: obligatorios, entre 2 y 50
// caracteres y solo letras, espacios y apóstrofes
export const crearRequisitosNombre = (valor, nombreCampo) => {
    const regexNombre = /^[A-Za-zÁÉÍÓÚáéíóúÑñ]+(?:[ '][A-Za-zÁÉÍÓÚáéíóúÑñ]+)*$/;

    return [
        {
            condicion: valor.trim().length > 0,
            mensaje: `${nombreCampo} son obligatorios.`
        },
        {
            condicion: valor.length >= 2 && valor.length <= 50,
            mensaje: `${nombreCampo} deben tener entre 2 y 50 caracteres.`
        },
        {
            condicion: regexNombre.test(valor),
            mensaje: `${nombreCampo} solo pueden contener letras, espacios y apóstrofes.`
        }
    ];
};

// Requisitos del teléfono: obligatorio, solo números y entre
// 10 y 15 caracteres, sin espacios ni indicativo con +
export const crearRequisitosTelefono = (valor) => {
    return [
        {
            condicion: valor.trim().length > 0,
            mensaje: "El teléfono es obligatorio."
        },
        {
            condicion: valor.length >= 10,
            mensaje: "El teléfono debe tener al menos 10 caracteres."
        },
        {
            condicion: valor.length <= 15,
            mensaje: "El teléfono no puede superar los 15 caracteres."
        },
        {
            condicion: /^[0-9]+$/.test(valor),
            mensaje: "El teléfono solo puede contener números."
        }
    ];
};

// Fecha de hoy en Bogotá y en formato AAAA-MM-DD, en-CA da ese
// orden y la zona evita que en la noche ya sea mañana en UTC
export const obtenerFechaActual = () => {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Bogota"
    }).format(new Date());
};

// La query llega como texto, vacío no debe pasar como 0.
export const esQueryEnteraPositiva = (valor) => {
    return (
        typeof valor === "string" &&
        /^\d+$/.test(valor) &&
        Number(valor) > 0
    );
};
