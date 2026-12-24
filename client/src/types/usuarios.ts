export type Usuario = {
  id_usuario: number;
  nombres: string;
  apellidos: string;
  correo: string;
  numero_telefono: string;
  fecha_nacimiento: string;
  rol: string;
  estado: string;
};

export type AccionModificar =
  | 'habilitar'
  | 'inhabilitar'
  | 'eliminar'
  | '';

export type TipoPestania = 'activo' | 'inactivo';
