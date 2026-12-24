import type { Especialista } from "@/services/horarios-servicio";

export const limpiarError = (setter: (texto: string) => void) => {
  setter('');
};

export const actualizarCampo = (
  texto: string,
  setter: (texto: string) => void,
  alCorregir: () => void
) => {
  setter(texto);
  alCorregir();
}

export const limpiarCampos = (datos: Record<string, string>) => {
  const datosLimpios: Record<string, string> = {};

  Object.keys(datos).forEach((campo) => {
    datosLimpios[campo] = datos[campo].trim();
  });

  return datosLimpios;
};

export const limpiarErrorCampo = (
  setErrores: (
    actualizar: (
      anteriores: Record<string, string | undefined>
    ) => Record<string, string | undefined>
  ) => void,
  campo: string
) => {
  setErrores((anteriores) => ({ ...anteriores, [campo]: undefined }));
};

export const limpiarErroresCampo = (
  setError: (texto: string) => void,
  setErrores: (
    actualizar: (
      anteriores: Record<string, string | undefined>
    ) => Record<string, string | undefined>
  ) => void,
  campo: string
) => {
  limpiarError(setError);
  limpiarErrorCampo(setErrores, campo);
};

export type Requisito = {
  condicion: boolean,
  mensaje: string
};

// Devuelve el mensaje del primer requisito que no se cumple
export const obtenerError = (requisitos: Requisito[]) => {
  return requisitos.find(
    requisito => !requisito.condicion
  )?.mensaje ?? null;
};

export const formatearHora = (hora: string) => {
  return hora.slice(0, 5);
};

// Recibe AAAA-MM-DD y devuelve DD-MM-AAAA
export const formatearFecha = (fecha: string) => {
  const soloFecha = fecha.split('T')[0];
  const [anio, mes, dia] = soloFecha.split('-');
  return `${dia}-${mes}-${anio}`;
};

// Precio con separador de miles colombiano
export const formatearPrecio = (precio: string | number) => {
  return `$${Number(precio).toLocaleString('es-CO')}`;
};

export const formatearHora12 = (hora: string) => {
  const horaRecortada = formatearHora(hora);
  const [horas, minutos] = horaRecortada.split(':');
  const horasNumero = parseInt(horas, 10);

  const periodo = horasNumero >= 12 ? 'p.m.' : 'a.m.';
  const horas12 = horasNumero % 12 === 0 ? 12 : horasNumero % 12;

  return `${horas12}:${minutos} ${periodo}`;
};

export const capitalizarPrimeraLetra = (texto: string) => {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
};

export const formatearFechaLarga = (
  fecha: string,
  incluirAnio: boolean = false,
  incluirDiaSemana: boolean = false
) => {
  const fechaBase = new Date(fecha.includes('T') ? fecha : `${fecha}T00:00:00`);

  const fechaFormateada = fechaBase.toLocaleDateString('es-CO', {
    timeZone: 'America/Bogota',
    ...(incluirDiaSemana ? { weekday: 'long' as const } : {}),
    day: 'numeric',
    month: 'long',
    ...(incluirAnio ? { year: 'numeric' as const } : {}),
  });

  return capitalizarPrimeraLetra(fechaFormateada);
};

// Devuelve la fecha de hoy en formato AAAA-MM-DD, con hora local de Bogotá.
export const obtenerFechaHoyISO = () => {
  const hoy = new Date();

  const anio = hoy.getFullYear();
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  const dia = String(hoy.getDate()).padStart(2, '0');

  return `${anio}-${mes}-${dia}`;
};

export const extraerPrimerNombre = (nombre: string) => {
  return nombre.split(' ')[0];
};

// Marca con (Yo) cuando el especialista es el propio admin
export const buscarEspecialista = (
  especialistas: Especialista[],
  idEspecialista: string
) => {

  const especialista = especialistas.find((especialista) => {
    return especialista.id_usuario.toString() === idEspecialista;
  })

  const nombres = extraerPrimerNombre(especialista?.nombres ?? '');

  let nombreCompleto = `${nombres} ${especialista?.apellidos}`;

  if (especialista?.rol === 'admin') {
    nombreCompleto += ' - (Yo)';
  }

  return nombreCompleto;
};

// Horas del local por defecto, cada 30 minutos
export const generarHoras = (
  inicio: string = '06:00',
  fin: string = '22:00',
  intervalo: number = 30
) => {
  const horas: string[] = [];

  let [horaInicio, minutosInicio] = inicio.split(':').map(Number);
  const [horaFin, minutosFin] = fin.split(':').map(Number);

  while (
    horaInicio < horaFin || (horaInicio === horaFin && minutosInicio <= minutosFin)
  ) {
    const hh = horaInicio.toString().padStart(2, '0');
    const mm = minutosInicio.toString().padStart(2, '0');
    horas.push(`${hh}:${mm}`);

    minutosInicio += intervalo;
    if (minutosInicio >= 60) {
      minutosInicio -= 60;
      horaInicio += 1;
    }
  }

  return horas;
};

// Quita tildes para buscar sin importar acentos
export const quitarAcentos = (texto: string) =>
  texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
