import { createElement, ComponentType } from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { quitarAcentos } from './formulario-utilidades';

export type IconoTabler = ComponentType<{
  size?: number,
  color?: string,
  strokeWidth?: number
}>;

type NombreIconoMaterial =
  keyof typeof MaterialCommunityIcons.glyphMap;

export type Icono = IconoTabler | NombreIconoMaterial;

export const obtenerIconoPorServicio = (
  infoIconos: { palabras: string[], icono: Icono }[],
  nombre: string,
  iconoPorDefecto: Icono
): IconoTabler => {
  const n = quitarAcentos(nombre.toLowerCase());

  const infoIcono = infoIconos.find((info) => {
    for (const palabra of info.palabras) {
      if (n.includes(quitarAcentos(palabra.toLowerCase()))) {
        return true;
      }
    }
  });

  const icono = infoIcono ? infoIcono.icono : iconoPorDefecto;

  if (typeof icono === 'string') {
    return ({ size, color }) =>
      createElement(MaterialCommunityIcons, {
        name: icono,
        size,
        color
      });
  }

  return icono;
};
