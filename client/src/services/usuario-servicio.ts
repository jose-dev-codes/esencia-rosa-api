import { peticionAutenticada, peticionPublica } from './peticion-servicio';

// Registra un nuevo usuario.
export const registrarUsuario = async (
  nombres: string,
  apellidos: string,
  correo: string,
  contrasena: string,
  numeroTelefono: string,
  fechaNacimiento: string,
  rol?: string,
  especialidades?: number[]
) => {
  return peticionPublica('/usuarios', {
    method: 'POST',
    body: JSON.stringify({
      nombres,
      apellidos,
      correo,
      contrasena,
      numero_telefono: numeroTelefono,
      fecha_nacimiento: fechaNacimiento,
      rol: rol === '' ? 'cliente' : rol,
      especialidades
    })
  });
};

// Consulta todos los usuarios.
export const listarUsuarios = async (rol: string, estado: string) => {
  const parametros = new URLSearchParams();

  if (rol) parametros.append('rol', rol);
  if (estado) parametros.append('estado', estado);

  const ruta = parametros.toString()
    ? `/usuarios?${parametros.toString()}`
    : '/usuarios';

  return peticionAutenticada(ruta);
};

// Consulta un usuario por su ID.
export const consultarUsuarioPorId = async (id: number) => {
  return peticionPublica(`/usuarios/${id}`);
};

// Cuenta usuarios activos por rol.
export const obtenerConteoUsuariosActivos = async () => {
  return peticionAutenticada('/usuarios/conteo-activos');
};

// Actualiza los datos personales de un usuario.
export const actualizarUsuario = async (
  id: number,
  nombres: string,
  apellidos: string,
  correo: string,
  numeroTelefono: string,
  fechaNacimiento: string
) => {
  return peticionAutenticada(`/usuarios/${id}`, {
    method: 'PUT',
    body: JSON.stringify({
      nombres,
      apellidos,
      correo,
      numero_telefono: numeroTelefono,
      fecha_nacimiento: fechaNacimiento
    })
  });
};

// Elimina un usuario por su ID.
export const eliminarUsuario = async (id: number) => {
  return peticionAutenticada(`/usuarios/${id}`, {
    method: 'DELETE'
  });
};

// Obtiene el perfil del usuario autenticado.
export const obtenerPerfil = async () => {
  const resultado = await peticionAutenticada('/usuarios/perfil');

  if (!resultado) return null;

  return {
    respuesta: resultado.respuesta,
    datos: resultado.datos.usuario
  };
};

// Actualiza la contraseña de un usuario.
export const actualizarContrasena = async (
  id: number,
  contrasena: string
) => {
  return peticionAutenticada(`/usuarios/${id}/contrasena`, {
    method: 'PATCH',
    body: JSON.stringify({ contrasena })
  });
};

// Habilita un usuario.
export const habilitarUsuario = async (id: number) => {
  return peticionAutenticada(`/usuarios/${id}/habilitar`, {
    method: 'PATCH'
  });
};

// Inhabilita un usuario.
export const inhabilitarUsuario = async (id: number) => {
  return peticionAutenticada(`/usuarios/${id}/inhabilitar`, {
    method: 'PATCH'
  });
};
