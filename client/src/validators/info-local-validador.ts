import { crearRequisitosHora, crearRequisitosTelefono } from './../utils/validacion-utilidades';
import { obtenerError, Requisito } from '@/utils/formulario-utilidades';

import type { ErroresInfoLocal } from '@/types/horarios';

export const validarInfoLocal = (
  direccion: string,
  telefono: string,
  horaAperturaSemana: string,
  horaCierreSemana: string,
  horaAperturaFinde: string,
  horaCierreFinde: string,
) => {
  const errores: ErroresInfoLocal = {};

  // Validación de la dirección
  const resquisitosDireccion: Requisito[] = [
    {
      condicion: direccion.trim().length > 0,
      mensaje: 'La dirección es obligatoria.'
    },
    {
      condicion: direccion.length >= 5 && direccion.length <= 100,
      mensaje: 'La dirección debe tener entre 5 y 100 caracteres.'
    },
    {
      condicion: /^[A-Za-zÁÉÍÓÚáéíóúÑñ0-9\s#\-.,]+$/.test(direccion),
      mensaje: 'Ingrese solo letras, números, espacios y estos símbolos (# - . ,)'
    }
  ];

  const errorDireccion = obtenerError(resquisitosDireccion);

  if (errorDireccion) errores.direccionLocal = errorDireccion;

  // Validación del teléfono
  const requisitosTelefono = crearRequisitosTelefono(telefono);
  const errorTelefono = obtenerError(requisitosTelefono);

  if (errorTelefono) errores.telefonoLocal = errorTelefono;

  // Validacion de las horas de atención en la semana
  const requisitosAperturaSemana = crearRequisitosHora(
    horaAperturaSemana, 'aperturaSemana'
  );
  const errorAperturaSemana = obtenerError(requisitosAperturaSemana);

  if (errorAperturaSemana) errores.horaAperturaSemana = errorAperturaSemana;

  const requisitosCierreSemana = crearRequisitosHora(
    horaCierreSemana, 'cierreSemana'
  );
  const errorCierreSemana = obtenerError(requisitosCierreSemana);

  if (errorCierreSemana) errores.horaCierreSemana = errorCierreSemana;

  // Validacion de las horas de atención los fines de semana
  const requisitosAperturaFinde = crearRequisitosHora(
    horaAperturaFinde, 'aperturaFinde'
  );
  const errorAperturaFinde = obtenerError(requisitosAperturaFinde);

  if (errorAperturaFinde) errores.horaAperturaFinde = errorAperturaFinde;

  const requisitosCierreFinde = crearRequisitosHora(
    horaCierreFinde, 'cierreFinde'
  );
  const errorCierreFinde = obtenerError(requisitosCierreFinde);

  if (errorCierreFinde) errores.horaCierreFinde = errorCierreFinde;

  return errores;
};
