import AsyncStorage from '@react-native-async-storage/async-storage';
import API_URL from '../../config/api';
import type { Horario } from '@/types/horarios';
import { verificarSesion } from './sesion-servicio';

export type Especialista = {
  id_usuario: string;
  nombres: string;
  apellidos: string;
  correo: string;
  numero_telefono: string;
  fecha_nacimiento: string;
  rol: string;
  estado: string
};

// SERVICIOS DE HORARIOS DEL ESPECIALISTA
// Trae los horarios registrados de un especialista
export const listarHorariosPorEspecialista = async (idEspecialista: string) => {
  const token = await AsyncStorage.getItem('token');

  if (!token) return null;

  const respuesta = await fetch(
    `${API_URL}/horarios?idEspecialista=${idEspecialista}`,
    {
      headers: {
        'Authorization': token
      }
    }
  );

  const sesionValida = await verificarSesion(respuesta);

  if (!sesionValida) return null;

  const datos: Horario[] = await respuesta.json();

  return {
    respuesta,
    datos
  };
};

// Pide al back crear el horario del día o actualizarlo si ya existe
export const crearOActualizarHorario = async (
  idEspecialista: string,
  diaSemana: string,
  horaInicio: string,
  horaFin: string
) => {
  const token = await AsyncStorage.getItem('token');

  if (!token) return null;

  const respuesta = await fetch(
    `${API_URL}/horarios`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token,
      },
      body: JSON.stringify({
        id_especialista: Number(idEspecialista),
        dia_semana: Number(diaSemana),
        hora_inicio: horaInicio,
        hora_fin: horaFin
      })
    }
  );

  const sesionValida = await verificarSesion(respuesta);

  if (!sesionValida) return null;

  const datos = await respuesta.json();

  return {
    respuesta,
    datos
  };
};

// Pide al back eliminar el horario de ese día
export const eliminarHorario = async (
  idEspecialista: string,
  diaSemana: string) => {
  const token = await AsyncStorage.getItem('token');

  if (!token) return null;

  const respuesta = await fetch(
    `${API_URL}/horarios?idEspecialista=${idEspecialista}&diaSemana=${diaSemana}`,
    {
      method: 'DELETE',
      headers: {
        'Authorization': token
      }
    }
  );

  const sesionValida = await verificarSesion(respuesta);

  if (!sesionValida) return null;

  const datos = await respuesta.json();

  return {
    respuesta,
    datos
  };
};

// SERVICIOS DE LA INFO DEL LOCAL
// Pide al back la info del local, si aún no hay viene sin datos
export const obtenerInfoLocal = async () => {
  const token = await AsyncStorage.getItem('token');

  if (!token) return null;

  const respuesta = await fetch(
    `${API_URL}/info-local`,
    {
      headers: {
        'Authorization': token
      }
    }
  );

  const sesionValida = await verificarSesion(respuesta);

  if (!sesionValida) return null;

  const datos = await respuesta.json();

  return {
    respuesta,
    datos
  };
};

// Pide al back guardar la info del local o actualizarla si ya existe
export const crearOActualizarInfoLocal = async (
  direccionLocal: string,
  telefonoLocal: string,
  horaAperturaSemana: string,
  horaCierreSemana: string,
  horaAperturaFinde: string,
  horaCierreFinde: string
) => {
  const token = await AsyncStorage.getItem('token');

  if (!token) return null;

  const respuesta = await fetch(
    `${API_URL}/info-local`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token,
      },
      body: JSON.stringify({
        direccion: direccionLocal,
        telefono: telefonoLocal,
        hora_apertura_semana: horaAperturaSemana,
        hora_cierre_semana: horaCierreSemana,
        hora_apertura_finde: horaAperturaFinde,
        hora_cierre_finde: horaCierreFinde
      })
    }
  );

  const sesionValida = await verificarSesion(respuesta);

  if (!sesionValida) return null;

  const datos = await respuesta.json();

  return {
    respuesta,
    datos
  };
};
