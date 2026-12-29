import {
  Animated,
  ScrollView,
  View,
  KeyboardAvoidingView
} from 'react-native';

import { useEffect, useState, useRef } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

import {
  actualizarCampo,
  limpiarCampos,
  limpiarError,
  limpiarErroresCampo,
  formatearFechaLarga,
  capitalizarPrimeraLetra as capitalizar
} from '@/utils/formulario-utilidades';

import { validarRegistro, ErroresRegistro } from '@/validators/usuario-validador';
import { obtenerRol } from '@/services/sesion-servicio';
import { obtenerServicios } from '@/services/servicio-servicio';
import { registrarUsuario } from '@/services/usuario-servicio';

import MaskedView from '@react-native-masked-view/masked-view';
import Boton from '@/components/boton';
import BarraScroll from '@/components/barra-scroll';
import CampoFormulario from '@/components/campo-formulario';
import MensajeError from '@/components/mensaje-error';
import Encabezado from '@/components/encabezado';
import ModalExito from '@/components/modal-exito';
import ModalFechaNacimiento from '@/components/modal-fecha-nacimiento';
import SelectorDesplegable from '@/components/selector-desplegable';
import CampoInformativo from '@/components/campo-informativo';
import ModalEspecialidades from '@/components/modal-especialidades';

import type { Servicio } from '@/types/servicios';

import { registroStyles } from '@/styles/registro-styles';

const PantallaRegistro = () => {
  const { rol: rolParam } = useLocalSearchParams();
  const rolUsuario = rolParam === 'especialista' ? 'especialista' : '';

  const [nombresUsuario, setNombresUsuario] = useState('');
  const [apellidosUsuario, setApellidosUsuario] = useState('');
  const [correoUsuario, setCorreoUsuario] = useState('');
  const [contrasenaUsuario, setContrasenaUsuario] = useState('');
  const [numeroTelefonoUsuario, setNumeroTelefonoUsuario] = useState('');
  const [fechaNacimientoUsuario, setFechaNacimientoUsuario] = useState('');
  const [mostrarExito, setMostrarExito] = useState(false);
  const [mostrarCalendario, setMostrarCalendario] = useState(false);
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [especialidadesSeleccionadas, setEspecialidadesSeleccionadas] =
    useState<number[]>([]);
  const [mostrarEspecialidades, setMostrarEspecialidades] = useState(false);
  const [esAdmin, setEsAdmin] = useState(false);
  const [registrando, setRegistrando] = useState(false);
  const [altoContenido, setAltoContenido] = useState(0);
  const [altoVentana, setAltoVentana] = useState(0);
  const [error, setError] = useState('');
  const [errores, setErrores] = useState<ErroresRegistro>({});

  const posicionScroll = useRef(new Animated.Value(0)).current;

  const textoEspecialidades = especialidadesSeleccionadas.length === 0
    ? 'Selecciona especialidades'
    : especialidadesSeleccionadas.length === 1
      ? servicios.find((servicio) =>
          servicio.id_servicio === especialidadesSeleccionadas[0]
        )?.nombre ?? '1 especialidad'
      : `${especialidadesSeleccionadas.length} especialidades`;

  const limpiarFormulario = () => {
    setNombresUsuario('');
    setApellidosUsuario('');
    setCorreoUsuario('');
    setContrasenaUsuario('');
    setNumeroTelefonoUsuario('');
    setFechaNacimientoUsuario('');
    setEspecialidadesSeleccionadas([]);
    setError('');
    setErrores({});
  };

  const alternarEspecialidad = (idServicio: number) => {
    setEspecialidadesSeleccionadas((prev) =>
      prev.includes(idServicio)
        ? prev.filter((id) => id !== idServicio)
        : [...prev, idServicio]
    );
  };

  const guardarInformacion = async () => {
    // Evita registrar 2 veces si se toca el botón rápido
    if (registrando) return;
    setRegistrando(true);
    limpiarError(setError);
    setErrores({});

    const datosLimpios = limpiarCampos({
      nombresUsuario,
      apellidosUsuario,
      correoUsuario,
      contrasenaUsuario,
      numeroTelefonoUsuario,
      fechaNacimientoUsuario
    });

    const especialidadesAsignadas = esAdmin && rolUsuario === 'especialista'
      ? especialidadesSeleccionadas
      : undefined;

    const erroresValidacion = validarRegistro(
      datosLimpios.nombresUsuario,
      datosLimpios.apellidosUsuario,
      datosLimpios.correoUsuario,
      datosLimpios.contrasenaUsuario,
      datosLimpios.numeroTelefonoUsuario,
      datosLimpios.fechaNacimientoUsuario,
      esAdmin ? rolUsuario : undefined,
      especialidadesAsignadas
    );

    if (Object.keys(erroresValidacion).length > 0) {
      setErrores(erroresValidacion);
      setRegistrando(false);
      return;
    }

    try {
      const resultado = await registrarUsuario(
        datosLimpios.nombresUsuario,
        datosLimpios.apellidosUsuario,
        datosLimpios.correoUsuario,
        datosLimpios.contrasenaUsuario,
        datosLimpios.numeroTelefonoUsuario,
        datosLimpios.fechaNacimientoUsuario,
        esAdmin ? rolUsuario : undefined,
        especialidadesAsignadas
      );

      if (!resultado.respuesta.ok) {
        setError(resultado.datos.error);
        return;
      }

      setMostrarExito(true);

    } catch (error) {
      console.error('Error al conectar con el servidor.', error);
      setError('No se pudo conectar con el servidor.');

    } finally {
      setRegistrando(false);
    }
  };

  useEffect(() => {
    const prepararRegistroAdmin = async () => {
      const rol = await obtenerRol();

      if (rol !== 'admin') return;

      setEsAdmin(true);

      if (rolUsuario !== 'especialista') return;

      const resultado = await obtenerServicios();

      if (!resultado || !resultado.respuesta.ok) return;

      // Al admin le llegan todos, pero especialidad exige activo
      const serviciosActivos = resultado.datos.filter(
        (servicio: Servicio) => servicio.estado === 'activo'
      );

      setServicios(serviciosActivos);
    };

    prepararRegistroAdmin();
  }, []);

  return (
    <SafeAreaView style={registroStyles.areaSegura}>
      <KeyboardAvoidingView
        style={registroStyles.vistaTeclado}
        behavior='padding'
      >
        <View style={registroStyles.encabezado}>
          <Encabezado
            titulo={esAdmin ? 'Registro (admin)' : 'Registro'}
            mostrarAtras
          />
        </View>

        <MaskedView
          style={{ flex: 1 }}
          maskElement={
            <LinearGradient
              colors={[
                'transparent',
                'black',
                'black',
                'transparent'
              ]}
              locations={[0, 0.015, 0.985, 1]}
              style={{ flex: 1 }}
            />
          }
        >
          <View style={{ flex: 1, position: 'relative' }}>
            <ScrollView
              style={{ paddingTop: 30 }}
              contentContainerStyle={registroStyles.contenedor}
              keyboardShouldPersistTaps='handled'
              showsVerticalScrollIndicator={false}
              onScroll={(evento) =>
                posicionScroll.setValue(evento.nativeEvent.contentOffset.y)
              }
              scrollEventThrottle={16}
              onContentSizeChange={(ancho, alto) => setAltoContenido(alto)}
              onLayout={(evento) =>
                setAltoVentana(evento.nativeEvent.layout.height)
              }
            >

              {esAdmin && (
                <CampoInformativo
                  etiqueta='Rol'
                  valor={capitalizar(rolUsuario)}
                  nombreIcono='account-cog-outline'
                />
              )}

              <CampoFormulario
                label='Nombres'
                placeholder={esAdmin
                  ? 'Nombres del usuario'
                  : 'Escribe tus nombres'
                }
                value={nombresUsuario}
                icono='account-outline'
                autoCapitalize='words'
                error={errores.nombres}
                onChangeText={(texto) =>
                  actualizarCampo(texto, setNombresUsuario, () =>
                    limpiarErroresCampo(setError, setErrores, 'nombres')
                  )
                }
              />

              <CampoFormulario
                label='Apellidos'
                placeholder={esAdmin
                  ? 'Apellidos del usuario'
                  : 'Escribe tus apellidos'
                }
                value={apellidosUsuario}
                icono='account-multiple-outline'
                autoCapitalize='words'
                error={errores.apellidos}
                onChangeText={(texto) =>
                  actualizarCampo(texto, setApellidosUsuario, () =>
                    limpiarErroresCampo(setError, setErrores, 'apellidos')
                  )
                }
              />

              <CampoFormulario
                label='Correo'
                placeholder='ejemplo@correo.com'
                value={correoUsuario}
                icono='email-outline'
                keyboardType='email-address'
                autoCapitalize='none'
                error={errores.correo}
                onChangeText={(texto) =>
                  actualizarCampo(texto, setCorreoUsuario, () =>
                    limpiarErroresCampo(setError, setErrores, 'correo')
                  )
                }
              />

              <CampoFormulario
                label='Contraseña'
                placeholder={esAdmin
                  ? 'Contraseña del usuario'
                  : 'Escribe tu contraseña'
                }
                value={contrasenaUsuario}
                icono='lock-outline'
                secureTextEntry
                autoCapitalize='none'
                error={errores.contrasena}
                onChangeText={(texto) =>
                  actualizarCampo(texto, setContrasenaUsuario, () =>
                    limpiarErroresCampo(setError, setErrores, 'contrasena')
                  )
                }
              />

              <CampoFormulario
                label='Número de teléfono'
                placeholder='Ej: 3001123456'
                value={numeroTelefonoUsuario}
                icono='phone-outline'
                keyboardType='phone-pad'
                error={errores.numeroTelefono}
                onChangeText={(texto) =>
                  actualizarCampo(texto, setNumeroTelefonoUsuario, () =>
                    limpiarErroresCampo(setError, setErrores, 'numeroTelefono')
                  )
                }
              />

              <SelectorDesplegable
                etiqueta='Fecha de nacimiento'
                icono='calendar-outline'
                valor={fechaNacimientoUsuario
                  ? formatearFechaLarga(fechaNacimientoUsuario, true)
                  : 'Selecciona una fecha'}
                tieneValor={!!fechaNacimientoUsuario}
                error={errores.fechaNacimiento}
                alPresionar={() => {
                  setMostrarCalendario(true);
                  limpiarErroresCampo(setError, setErrores, 'fechaNacimiento');
                }}
              />

              {esAdmin && rolUsuario === 'especialista' && (
                <SelectorDesplegable
                  etiqueta='Especialidades'
                  icono='hand-heart'
                  valor={textoEspecialidades}
                  tieneValor={especialidadesSeleccionadas.length > 0}
                  error={errores.especialidades}
                  alPresionar={() => {
                    setMostrarEspecialidades(true);
                    limpiarErroresCampo(setError, setErrores, 'especialidades');
                  }}
                />
              )}

              {error && <MensajeError mensaje={error} />}

              <View style={registroStyles.contenedorBotones}>
                <Boton
                  texto={registrando ? 'Registrando...' : 'Registrarse'}
                  onPress={guardarInformacion}
                />
              </View>

            </ScrollView>

            {altoContenido > altoVentana + 35 && (
              <BarraScroll
                posicionScroll={posicionScroll}
                altoContenido={altoContenido}
                altoVentana={altoVentana}
              />
            )}
          </View>
        </MaskedView>

        <ModalFechaNacimiento
          visible={mostrarCalendario}
          alCerrar={() => setMostrarCalendario(false)}
          fechaSeleccionada={fechaNacimientoUsuario}
          alSeleccionar={(fecha) => setFechaNacimientoUsuario(fecha)}
        />

        <ModalEspecialidades
          visible={mostrarEspecialidades}
          alCerrar={() => setMostrarEspecialidades(false)}
          servicios={servicios}
          seleccionadas={especialidadesSeleccionadas}
          alAlternar={alternarEspecialidad}
        />

        <ModalExito
          visible={mostrarExito}
          mensaje={esAdmin
            ? `${capitalizar(rolUsuario)} registrado correctamente.`
            : 'Usuario registrado correctamente.'}
          onClose={() => {
            limpiarFormulario();
            if (esAdmin) {
              router.back();
            } else {
              router.replace('/iniciar-sesion');
            }
          }}
        />

      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default PantallaRegistro;
