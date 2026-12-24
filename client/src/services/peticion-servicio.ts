import API_URL from '../../config/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { verificarSesion } from './sesion-servicio';

// Petición con token y verificación de sesión ya resueltos
export const peticionAutenticada = async (
  ruta: string,
  opciones: RequestInit = {}
) => {
  const token = await AsyncStorage.getItem('token');

  if (!token) return null;

  const respuesta = await fetch(`${API_URL}${ruta}`, {
    ...opciones,
    headers: {
      ...(opciones.body
        ? { 'Content-Type': 'application/json' }
        : {}),
      'Authorization': token,
      ...opciones.headers
    }
  });

  const sesionValida = await verificarSesion(respuesta);

  if (!sesionValida) return null;

  const datos = await respuesta.json();

  return { respuesta, datos };
};

// Petición sin exigir sesión, manda token solo si existe
export const peticionPublica = async (
  ruta: string,
  opciones: RequestInit = {}
) => {
  const token = await AsyncStorage.getItem('token');

  const respuesta = await fetch(`${API_URL}${ruta}`, {
    ...opciones,
    headers: {
      ...(opciones.body
        ? { 'Content-Type': 'application/json' }
        : {}),
      ...(token ? { 'Authorization': token } : {}),
      ...opciones.headers
    }
  });

  const datos = await respuesta.json();

  return { respuesta, datos };
};
