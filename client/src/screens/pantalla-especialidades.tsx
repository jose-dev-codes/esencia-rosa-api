import { Animated, ScrollView, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState, useCallback, useRef, useEffect } from 'react';
import { useFocusEffect, router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import MaskedView from '@react-native-masked-view/masked-view';

import {
  IconBrush,
  IconEyeClosed,
  IconPlus,
  IconSparkleHighlight,
  IconWand,
  IconTrash
} from '@tabler/icons-react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { obtenerIconoPorServicio } from '@/utils/global-utilidades';
import {
  obtenerServicios,
  obtenerServiciosPorEspecialista
} from '@/services/servicio-servicio';
import {
  crearEspecialidades,
  eliminarEspecialidad
} from '@/services/especialidad-servicio';
import { obtenerRol } from '@/services/sesion-servicio';
import {
  validarCrearEspecialidades,
  validarEliminarEspecialidad
} from '@/validators/especialidad-validador';

import Encabezado from '@/components/encabezado';
import PantallaCarga from '@/components/pantalla-carga';
import BotonTarjeta from '@/components/boton-tarjeta';
import BotonFlotante from '@/components/boton-flotante';
import BarraScroll from '@/components/barra-scroll';
import EstadoVacio from '@/components/estado-vacio';
import ModalModificar from '@/components/modal-modificar';
import ModalMensaje from '@/components/modal-mensaje';
import ModalExito from '@/components/modal-exito';
import ModalEspecialidades from '@/components/modal-especialidades';
import CampoInformativo from '@/components/campo-informativo';

import type { Servicio } from '@/types/servicios';

import { citasStyles } from '@/styles/citas-styles';
import { horariosStyles } from '@/styles/horarios-styles';

// Palabras sin tilde ni ñ, se comparan sin acentos
const iconosPorServicio = [
  { palabras: ['ceja'], icono: IconEyeClosed },
  {
    palabras: ['unas', 'manicure', 'pedicure'],
    icono: IconBrush
  },
  {
    palabras: ['facial', 'limpieza'],
    icono: IconSparkleHighlight
  },
  { palabras: ['depilacion'], icono: IconWand }
];

const PantallaEspecialidades = () => {
  const { id_usuario, nombre } = useLocalSearchParams();

  const idUsuario = id_usuario?.toString() ?? '';
  const nombreEspecialista = nombre?.toString() ?? '';

  const [especialidades, setEspecialidades] = useState<Servicio[]>([]);
  const [catalogo, setCatalogo] = useState<Servicio[]>([]);
  const [seleccionadas, setSeleccionadas] = useState<number[]>([]);
  const [cargando, setCargando] = useState(true);
  const [rol, setRol] = useState('');
  const [altoContenido, setAltoContenido] = useState(0);
  const [altoVentana, setAltoVentana] = useState(0);
  const [modalCatalogoVisible, setModalCatalogoVisible] = useState(false);
  const [modalConfirmacionVisible, setModalConfirmacionVisible] = useState(false);
  const [especialidadSeleccionada, setEspecialidadSeleccionada] =
    useState<Servicio | null>(null);
  const [mensajeError, setMensajeError] = useState('');
  const [tituloError, setTituloError] = useState('');
  const [modalMensajeVisible, setModalMensajeVisible] = useState(false);
  const [mensajeExito, setMensajeExito] = useState('');
  const [modalExitoVisible, setModalExitoVisible] = useState(false);
  // Compartido entre agregar y eliminar, bloquea ambos
  const [procesando, setProcesando] = useState(false);

  const insets = useSafeAreaInsets();
  const yaCargo = useRef(false);
  // Evita que el redireccionamiento se ejecute 2 veces en dev
  const yaRedirigio = useRef(false);
  const opacidad = useRef(new Animated.Value(1)).current;
  const posicionScroll = useRef(new Animated.Value(0)).current;

  const mostrarBarraScroll =
    especialidades.length > 0 &&
    altoContenido > altoVentana + 25;

  const mostrarError = (titulo: string, mensaje: string) => {
    setTituloError(titulo);
    setMensajeError(mensaje);
    setModalMensajeVisible(true);
  };

  const cargarEspecialidades = async () => {
    // Solo la primera vez se muestra carga, al volver no parpadea
    if (!yaCargo.current) setCargando(true);

    try {
      const resultado = await obtenerServiciosPorEspecialista(idUsuario);

      if (resultado?.respuesta.ok) {
        setEspecialidades(resultado.datos);
      } else if (resultado) {
        mostrarError(
          'No se pudo cargar.',
          resultado.datos.error ?? 'No se pudieron cargar las especialidades.'
        );
      }

    } catch (error) {
      console.error('No se pudo conectar con el servidor.', error);
      mostrarError(
        'No se pudo cargar.',
        'No se pudo conectar con el servidor.'
      );

    } finally {
      yaCargo.current = true;
      setCargando(false);
    }
  };

  const abrirCatalogo = async () => {
    if (rol !== 'admin') return;

    try {
      const resultado = await obtenerServicios();

      if (!resultado?.respuesta.ok) {
        mostrarError(
          'No se pudo cargar.',
          resultado?.datos.error ?? 'No se pudieron cargar los servicios.'
        );
        return;
      }

      const idsActuales = especialidades.map(
        (especialidad) => especialidad.id_servicio
      );

      // Solo activas y que todavía no tenga
      setCatalogo(resultado.datos.filter((servicio: Servicio) =>
        servicio.estado === 'activo' &&
        !idsActuales.includes(servicio.id_servicio)
      ));

    } catch (error) {
      console.error('No se pudo conectar con el servidor.', error);
      mostrarError(
        'No se pudo cargar.',
        'No se pudo conectar con el servidor.'
      );
      return;
    }

    setSeleccionadas([]);
    setModalCatalogoVisible(true);
  };

  const alternarEspecialidad = (idServicio: number) => {
    if (procesando) return;

    setSeleccionadas((prev) =>
      prev.includes(idServicio)
        ? prev.filter((id) => id !== idServicio)
        : [...prev, idServicio]
    );
  };

  // Listo en el catálogo crea las marcadas, sin marcar solo cierra
  const guardarEspecialidades = async () => {
    if (procesando || rol !== 'admin') return;

    if (seleccionadas.length === 0) {
      setModalCatalogoVisible(false);
      return;
    }

    const errorValidacion = validarCrearEspecialidades(idUsuario, seleccionadas);

    if (errorValidacion) {
      setModalCatalogoVisible(false);
      mostrarError('No se pudo agregar.', errorValidacion);
      return;
    }

    setProcesando(true);

    try {
      const resultado = await crearEspecialidades(idUsuario, seleccionadas);

      setModalCatalogoVisible(false);

      if (resultado?.respuesta.ok) {
        setMensajeExito('Especialidades agregadas correctamente.');
        setModalExitoVisible(true);
        return;
      }

      mostrarError(
        'No se pudo agregar.',
        resultado?.datos.error ?? 'No se pudieron agregar las especialidades.'
      );

    } catch (error) {
      console.error('No se pudo conectar con el servidor.', error);
      setModalCatalogoVisible(false);
      mostrarError(
        'No se pudo agregar.',
        'No se pudo conectar con el servidor.'
      );

    } finally {
      setProcesando(false);
      setSeleccionadas([]);
    }
  };

  const confirmarEliminar = async () => {
    if (!especialidadSeleccionada || procesando || rol !== 'admin') return;

    const idServicio = especialidadSeleccionada.id_servicio.toString();

    const errorValidacion = validarEliminarEspecialidad(idUsuario, idServicio);

    if (errorValidacion) {
      setModalConfirmacionVisible(false);
      mostrarError('No se pudo eliminar.', errorValidacion);
      return;
    }

    setProcesando(true);

    try {
      const resultado = await eliminarEspecialidad(idUsuario, idServicio);

      setModalConfirmacionVisible(false);

      if (resultado?.respuesta.ok) {
        setMensajeExito('Especialidad eliminada correctamente.');
        setModalExitoVisible(true);
        return;
      }

      mostrarError(
        'No se pudo eliminar.',
        resultado?.datos.error ?? 'No se pudo eliminar la especialidad.'
      );

    } catch (error) {
      console.error('No se pudo conectar con el servidor.', error);
      setModalConfirmacionVisible(false);
      mostrarError(
        'No se pudo eliminar.',
        'No se pudo conectar con el servidor.'
      );

    } finally {
      setProcesando(false);
    }
  };

  useEffect(() => {
    const verificarRol = async () => {
      const rolActual = await obtenerRol();
      setRol(rolActual);

      // Sin pila detrás, back() deja en blanco,
      // por eso se borra todo y se va a inicio
      if (
        (rolActual !== 'admin' && rolActual !== 'especialista' || !idUsuario)
        && !yaRedirigio.current
      ) {
        yaRedirigio.current = true;
        router.dismissAll();
        router.replace('/inicio');
      }
    };

    verificarRol();
  }, []);

  useFocusEffect(
    useCallback(() => {
      if ((rol !== 'admin' && rol !== 'especialista') || !idUsuario) return;

      cargarEspecialidades();
    }, [rol])
  );

  return (
    <SafeAreaView style={citasStyles.areaSegura} edges={['top', 'bottom']}>
      {cargando ? (
        <PantallaCarga />
      ) : (
        <>
          <View style={citasStyles.encabezado}>
            <Encabezado
              titulo={rol === 'especialista'
                ? 'Mis especialidades'
                : 'Especialidades'
              }
              mostrarAtras
            />
          </View>

          <View style={{ marginHorizontal: 20, marginTop: 20 }}>
            <CampoInformativo
              etiqueta='Especialista'
              valor={nombreEspecialista || 'Cargando...'}
              nombreIcono='account-outline'
            />
          </View>

          {especialidades.length > 0 && (
            <View style={{ flex: 1 }}>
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
                    style={{
                      paddingHorizontal: 15,
                      alignSelf: 'stretch',
                      backgroundColor: '#FCE3EE',
                      paddingTop: 8
                    }}
                    showsVerticalScrollIndicator={false}
                    onScroll={(evento) =>
                      posicionScroll.setValue(evento.nativeEvent.contentOffset.y)
                    }
                    scrollEventThrottle={16}
                    onContentSizeChange={(ancho, alto) =>
                      setAltoContenido(alto)
                    }
                    onLayout={(evento) =>
                      setAltoVentana(evento.nativeEvent.layout.height)
                    }
                    contentContainerStyle={citasStyles.contenedor}
                  >
                    {especialidades.map((especialidad) => {
                      const Icono = obtenerIconoPorServicio(
                        iconosPorServicio,
                        especialidad.nombre,
                        'hand-heart-outline'
                      );

                      return (
                        <View
                          key={especialidad.id_servicio}
                          style={[
                            horariosStyles.tarjeta,
                            { flexDirection: 'row', padding: 12 }
                          ]}
                        >
                          <View style={citasStyles.encabezadoCita}>
                            <Icono
                              size={25}
                              color='#D922AC'
                              strokeWidth={2.1}
                            />

                            <View>
                              <Text
                                style={[
                                  horariosStyles.dia,
                                  { marginBottom: 0 }]}
                              >
                                {especialidad.nombre}
                              </Text>
                            </View>
                          </View>

                          {rol === 'admin' && (
                            <View
                              style={[
                                horariosStyles.filaBotones,
                                { alignItems: 'center' }
                              ]}
                            >
                              <BotonTarjeta
                                icono={IconTrash}
                                onPress={() => {
                                  setEspecialidadSeleccionada(especialidad);
                                  setModalConfirmacionVisible(true);
                                }}
                                variante='peligro'
                                paddingVertical={4}
                                paddingHorizontal={4}
                              />
                            </View>
                          )}
                        </View>
                      );
                    })}
                  </ScrollView>

                  {mostrarBarraScroll && (
                    <BarraScroll
                      posicionScroll={posicionScroll}
                      altoContenido={altoContenido}
                      altoVentana={altoVentana}
                    />
                  )}
                </View>
              </MaskedView>
              <View style={{ height: 20 }}></View>
            </View>
          )}

          {especialidades.length === 0 && (
            <EstadoVacio
              opacidad={opacidad}
              icono={
                <MaterialCommunityIcons
                  name='hand-heart'
                  size={90}
                  color='#D922AC'
                />
              }
              texto='¡Especialista sin especialidades!'
              gap={8}
            />
          )}

          {rol === 'admin' && (
            <BotonFlotante
              texto='Especialidad'
              onPress={abrirCatalogo}
              icono={IconPlus}
              iconSize={30}
              strokeWidth={2.2}
              gap={3}
              bottom={insets.bottom + 50}
            />
          )}

          <ModalEspecialidades
            visible={modalCatalogoVisible}
            alCerrar={guardarEspecialidades}
            servicios={catalogo}
            seleccionadas={seleccionadas}
            alAlternar={alternarEspecialidad}
            textoBoton={procesando ? 'Agregando...' : 'Listo'}
          />

          <ModalModificar
            visible={modalConfirmacionVisible}
            accion='eliminar'
            nombre='especialidad'
            adjetivo='esta'
            advertencia='Si confirmas, no la podrás recuperar.'
            textoConfirmar={procesando ? 'Eliminando...' : undefined}
            alCerrar={() => {
              if (procesando) return;
              setModalConfirmacionVisible(false);
              setEspecialidadSeleccionada(null);
            }}
            alConfirmar={confirmarEliminar}
          />

          <ModalMensaje
            visible={modalMensajeVisible}
            titulo={tituloError}
            mensaje={mensajeError}
            alCerrar={() => {
              setModalMensajeVisible(false);
              setTituloError('');
              setMensajeError('');
              setEspecialidadSeleccionada(null);
            }}
          />

          <ModalExito
            visible={modalExitoVisible}
            mensaje={mensajeExito}
            onClose={() => {
              setModalExitoVisible(false);
              setEspecialidadSeleccionada(null);
              cargarEspecialidades();
            }}
          />
        </>
      )}
    </SafeAreaView>
  );
};

export default PantallaEspecialidades;
