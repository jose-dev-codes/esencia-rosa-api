import {
  Animated,
  ScrollView,
  Text,
  View
} from 'react-native';
import { useCallback, useRef, useEffect, useState } from 'react';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import MaskedView from '@react-native-masked-view/masked-view';

import {
  IconCalendarEvent,
  IconPhone,
  IconUserStar,
  IconPlus,
  IconUsersGroup,
  IconUser
} from '@tabler/icons-react-native';

import {
  listarUsuarios,
  eliminarUsuario,
  habilitarUsuario,
  inhabilitarUsuario
} from '@/services/usuario-servicio';
import { obtenerRol } from '@/services/sesion-servicio';
import {
  formatearFecha,
  quitarAcentos,
  extraerPrimerNombre as nombreCorto,
  capitalizarPrimeraLetra as capitalizar
} from '@/utils/formulario-utilidades';
import { obtenerServiciosPorEspecialista } from '@/services/servicio-servicio';

import BotonTarjeta from '@/components/boton-tarjeta';
import Encabezado from '@/components/encabezado';
import BarraBusqueda from '@/components/barra-busqueda';
import ModalExito from '@/components/modal-exito';
import PantallaCarga from '@/components/pantalla-carga';
import PestaniaFiltro from '@/components/pestania-filtro';
import ModalModificar from '@/components/modal-modificar';
import EstadoVacio from '@/components/estado-vacio';
import ModalAdmin from '@/components/modal-admin';
import ModalMensaje from '@/components/modal-mensaje';
import BotonFlotante from '@/components/boton-flotante';
import BarraScroll from '@/components/barra-scroll';

import type { Usuario, AccionModificar, TipoPestania } from '@/types/usuarios';

import { usuariosStyles } from '@/styles/usuarios-styles';
import { citasStyles } from '@/styles/citas-styles';
import { serviciosStyles } from '@/styles/servicios-styles';

const PantallaUsuarios = () => {
  const { rol: rolPanel } = useLocalSearchParams();

  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [rolUsuario, setRolUsuario] = useState('');
  const [altoContenido, setAltoContenido] = useState(0);
  const [altoVentana, setAltoVentana] = useState(0);
  const [modalExitoVisible, setModalExitoVisible] = useState(false);
  const [usuarioSeleccionado, setUsuarioSeleccionado] =
    useState<Usuario | null>(null);
  const [modalInfoVisible, setModalInfoVisible] = useState(false);
  const [modalConfirmacionVisible, setModalConfirmacionVisible] = useState(false);
  const [accionModificar, setAccionModificar] = useState<AccionModificar>('');
  const [mensajeError, setMensajeError] = useState('');
  const [tituloError, setTituloError] = useState('');
  const [procesandoAccion, setProcesandoAccion] = useState(false);
  const [modalMensajeVisible, setModalMensajeVisible] = useState(false);
  const [pestania, setPestania] = useState<TipoPestania>('activo');
  const [busqueda, setBusqueda] = useState('');
  const [especialidadesTexto, setEspecialidadesTexto] = useState('');
  const [cargando, setCargando] = useState(true);

  const insets = useSafeAreaInsets();
  const opacidad = useRef(new Animated.Value(1)).current;
  const posicionScroll = useRef(new Animated.Value(0)).current;

  const yaCargo = useRef(false);

  // Evita que el redireccionamiento se ejecute 2 veces en dev
  const yaRedirigio = useRef(false);

  const esEspecialista = rolPanel === 'especialista';

  const esRolPanelValido =
    rolPanel === 'especialista' || rolPanel === 'cliente';

  const rolPanelTexto = Array.isArray(rolPanel)
    ? rolPanel[0] ?? ''
    : rolPanel ?? '';

  const esAdmin = rolUsuario === 'admin';

  const textosAccion = {
    habilitar: {
      confirmando: 'Habilitando...',
      exito: `${capitalizar(rolPanelTexto)} habilitado correctamente.`
    },
    inhabilitar: {
      confirmando: 'Inhabilitando...',
      exito: `${capitalizar(rolPanelTexto)} inhabilitado correctamente.`
    },
    eliminar: {
      confirmando: 'Eliminando...',
      exito: `${capitalizar(rolPanelTexto)} eliminado correctamente.`
    },
  };

  // Filtra por búsqueda, rol y estado ya vienen filtrados del back
  const usuariosFiltrados = usuarios.filter((usuario) => {
    const busquedaLimpia = quitarAcentos(busqueda.toLowerCase());
    const nombreCompleto = quitarAcentos(
      `${usuario.nombres} ${usuario.apellidos}`.toLowerCase()
    );

    const correo = quitarAcentos(usuario.correo.toLowerCase());
    const palabras = busquedaLimpia.split(' ').filter(Boolean);

    return palabras.every((palabra) =>
      nombreCompleto.includes(palabra) || correo.includes(palabra)
    );
  });

  const textosVacio = {
    activo: esEspecialista
      ? '¡No hay especialistas activos!'
      : '¡No hay clientes activos!',
    inactivo: esEspecialista
      ? '¡No hay especialistas inactivos!'
      : '¡No hay clientes inactivos!'
  };

  const textoVacioActual = busqueda !== ''
    ? '¡No hay resultados!'
    : textosVacio[pestania];

  const colorIconoDato = usuarioSeleccionado?.estado === 'inactivo'
    ? '#A8A8A8'
    : '#E42BB8';

  const nombreSeleccionado =
    `${usuarioSeleccionado?.nombres ?? ''} ` +
    `${usuarioSeleccionado?.apellidos ?? ''}`;

  const fechaNacimientoSeleccionado = formatearFecha(
    usuarioSeleccionado?.fecha_nacimiento ?? ''
  );

  const textoPlaceholder = `Buscar ${esEspecialista
    ? 'especialistas'
    : 'clientes'
  } ${pestania === 'activo' ? 'activos' : 'inactivos'}...`;

  const textoAccionActual = accionModificar
    ? textosAccion[accionModificar]
    : undefined;

  const IconoVacio = esEspecialista
    ? IconUserStar
    : IconUsersGroup;

  const cargarUsuarios = async () => {
    // Solo la primera vez se muestra carga, al volver no parpadea
    if (!yaCargo.current) setCargando(true);

    try {
      const resultado = await listarUsuarios(rolPanelTexto, pestania);

      if (resultado?.respuesta.ok) {
        setUsuarios(resultado.datos.usuarios);
      } else if (resultado) {
        mostrarError(
          'No se pudo cargar.',
          resultado.datos.error ?? 'No se pudo cargar la lista.'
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

    Animated.sequence([
      Animated.timing(opacidad, {
        toValue: 0,
        duration: 3,
        useNativeDriver: true
      }),
      Animated.timing(opacidad, {
        toValue: 1,
        duration: 90,
        useNativeDriver: true
      })
    ]).start();
  };

  const cargarEspecialidades = async () => {
    if (!usuarioSeleccionado || !esEspecialista) return;

    setEspecialidadesTexto('Cargando...');

    try {
      const id = usuarioSeleccionado.id_usuario.toString();
      const especialidades = await obtenerServiciosPorEspecialista(id);

      if (especialidades?.respuesta.ok) {
        const nombres = especialidades.datos
          .map((s: { nombre: string }) => s.nombre);

        const texto = nombres.length > 1
          ? `${nombres[0]} y ${nombres.length - 1} más`
          : nombres[0];

        setEspecialidadesTexto(texto || 'Sin especialidad.');
      } else {
        setEspecialidadesTexto('No se pudieron cargar.');
      }

    } catch (error) {
      console.error('No se pudo conectar con el servidor.', error);
      setEspecialidadesTexto('No se pudieron cargar.');
    }
  };

  const irAEspecialidades = () => {
    if (!usuarioSeleccionado) return;

    setModalInfoVisible(false);

    router.push({
      pathname: '/especialidades',
      params: {
        id_usuario: usuarioSeleccionado.id_usuario,
        nombre: nombreSeleccionado
      }
    });
  };

  const cambiarPestania = (nuevaPestania: TipoPestania) => {
    if (nuevaPestania === pestania) return;

    Animated.timing(opacidad, {
      toValue: 0,
      duration: 7,
      useNativeDriver: true
    }).start(() => {
      setPestania(nuevaPestania);
    });
  };

  const mostrarError = (titulo: string, mensaje: string) => {
    setTituloError(titulo);
    setMensajeError(mensaje);
    setModalMensajeVisible(true);
  };

  const confirmarAccion = async (usuario: Usuario) => {
    // Evita ejecutar la acción 2 veces con doble toque
    if (procesandoAccion) return;

    setProcesandoAccion(true);

    try {
      const id = usuario.id_usuario;
      const acciones = {
        inhabilitar: inhabilitarUsuario,
        eliminar: eliminarUsuario,
        habilitar: habilitarUsuario
      };

      const ejecutarAccion =
        acciones[accionModificar as keyof typeof acciones] ??
        habilitarUsuario;

      const resultado = await ejecutarAccion(id);

      setModalConfirmacionVisible(false);

      if (resultado?.respuesta.ok) {
        setModalExitoVisible(true);
        return;
      }

      mostrarError(
        '',
        resultado?.datos.error ?? 'No se pudo completar la acción.'
      );

    } catch (error) {
      console.error('No se pudo conectar con el servidor.', error);
      setModalConfirmacionVisible(false);
      mostrarError('', 'No se pudo conectar con el servidor.');

    } finally {
      setProcesandoAccion(false);
    }
  };

  const cerrarModalInfo = () => {
    setUsuarioSeleccionado(null);
    setModalInfoVisible(false);
    setEspecialidadesTexto('');
  };

  const mostrarConfirmacion = (usuario: Usuario) => {
    setUsuarioSeleccionado(usuario);
    setModalConfirmacionVisible(true);
  };

  const abrirConfirmacion = (accion: AccionModificar) => {
    if (usuarioSeleccionado === null) return;

    setModalInfoVisible(false);
    setAccionModificar(accion);
    mostrarConfirmacion(usuarioSeleccionado);
  };

  const esInactivo = (usuario: Usuario) => usuario.estado === 'inactivo';

  const obtenerIconoUsuario = (
    tamanio: number,
    color: string,
    grosor: number
  ) => {
    const Icono = esEspecialista ? IconUserStar : IconUser;

    return (
      <Icono
        size={tamanio}
        color={color}
        strokeWidth={grosor}
      />
    );
  };

  const obtenerIconoDato = (Icono: typeof IconPhone) => (
    <Icono
      size={23}
      color={colorIconoDato}
      strokeWidth={1.6}
    />
  );

  useFocusEffect(
    useCallback(() => {
      // Sin rol admin no se carga nada, la pantalla ya va a salir
      if (rolUsuario !== 'admin' || !esRolPanelValido) return;

      cargarUsuarios();
    }, [rolPanelTexto, pestania, rolUsuario])
  );

  useEffect(() => {
    const verificarRol = async () => {
      const rol = await obtenerRol();
      setRolUsuario(rol);

      // Sin pila detrás, back() deja en blanco,
      // por eso se borra todo y se va a inicio
      if (
        (rol !== 'admin' || !esRolPanelValido) &&
        !yaRedirigio.current
      ) {
        yaRedirigio.current = true;
        router.dismissAll();
        router.replace('/inicio');
      }
    };

    verificarRol();
  }, []);

  useEffect(() => {
    if (modalInfoVisible) {
      cargarEspecialidades();
    }
  }, [modalInfoVisible, usuarioSeleccionado]);

  return (
    <SafeAreaView style={usuariosStyles.areaSegura}>
      {cargando && usuarios.length === 0 ? (
        <PantallaCarga />
      ) : (
        <>
          <View style={usuariosStyles.encabezado}>
            <Encabezado titulo={esEspecialista
                ? 'Especialistas'
                : 'Clientes'
              }
              mostrarAtras
            />
          </View>

          <View style={{marginTop: 20, marginHorizontal: 20}}>
            <BarraBusqueda
              value={busqueda}
              placeholder={textoPlaceholder}
              icono='magnify'
              onChangeText={setBusqueda}
            />
          </View>

          <View style={[citasStyles.acciones, {gap: 10, marginTop: 8}]}>
            <PestaniaFiltro
              texto='Activos'
              activo={pestania === 'activo'}
              onPress={() => cambiarPestania('activo')}
            />

            <PestaniaFiltro
              texto='Inactivos'
              activo={pestania === 'inactivo'}
              onPress={() => cambiarPestania('inactivo')}
            />
          </View>

          {usuariosFiltrados.length > 0 && (
            <View style={{flex: 1}}>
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
                <Animated.View
                  style={{
                  opacity: opacidad,
                  flex: 1,
                  position: 'relative',
                }}>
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
                    onContentSizeChange={(ancho, alto) => setAltoContenido(alto)}
                    onLayout={(evento) =>
                      setAltoVentana(evento.nativeEvent.layout.height)
                    }
                    contentContainerStyle={usuariosStyles.contenedor}
                  >
                    {usuariosFiltrados.map((usuario) => {
                      const inactivo = esInactivo(usuario);

                      return (
                        <View
                          key={usuario.id_usuario}
                          style={[
                            usuariosStyles.tarjeta,
                            inactivo && serviciosStyles.servicioInactivo
                          ]}
                        >
                          <View style={usuariosStyles.encabezadoTarjeta}>
                            {obtenerIconoUsuario(
                              30, inactivo ? '#A8A8A8' : '#D922AC', 1.7
                            )}

                            <View style={usuariosStyles.contenedorNombre}>
                              <Text
                                style={[
                                  usuariosStyles.nombre,
                                  inactivo && serviciosStyles.textoInactivo
                                ]}
                              >
                                {nombreCorto(usuario.nombres)} {usuario.apellidos}
                              </Text>
                            </View>
                          </View>

                          <View
                            style={[
                              usuariosStyles.separador,
                              inactivo && { backgroundColor: '#A8A8A8' }
                            ]}
                          />

                          <View style={usuariosStyles.contenedorTarjeta}>
                            <View style={usuariosStyles.filaDatos}>
                              <View style={usuariosStyles.contenedorTextoTarjeta}>
                                <Text
                                  style={[
                                    usuariosStyles.etiqueta,
                                    inactivo && serviciosStyles.textoInactivo
                                  ]}
                                >
                                  Rol:
                                </Text>

                                <Text
                                  style={[
                                    usuariosStyles.dato,
                                    inactivo && serviciosStyles.textoInactivo
                                  ]}
                                >
                                  {usuario.rol}
                                </Text>
                              </View>

                              <View style={usuariosStyles.contenedorTextoTarjeta}>
                                <Text
                                  style={[
                                    usuariosStyles.etiqueta,
                                    inactivo && serviciosStyles.textoInactivo
                                  ]}
                                >
                                  Estado:
                                </Text>

                                <Text
                                  style={[
                                    usuariosStyles.dato,
                                    inactivo && serviciosStyles.textoInactivo
                                  ]}
                                >
                                  {usuario.estado}
                                </Text>
                              </View>
                            </View>

                            <View style={{ flex: 1, justifyContent: 'center' }}>
                              <BotonTarjeta
                                texto='Administrar'
                                borderColor={
                                  inactivo
                                    ? 'rgba(228, 43, 184, 0.50)'
                                    : undefined
                                }
                                onPress={() => {
                                  setUsuarioSeleccionado(usuario);
                                  setModalInfoVisible(true);
                                }}
                              />
                            </View>
                          </View>
                        </View>
                      );
                    })}
                  </ScrollView>

                  {usuariosFiltrados.length > 0 &&
                    altoContenido > altoVentana + 25 && (
                      <BarraScroll
                        posicionScroll={posicionScroll}
                        altoContenido={altoContenido}
                        altoVentana={altoVentana}
                      />
                    )
                  }
                </Animated.View>
              </MaskedView>
              <View style={{ height: 20 }}></View>
            </View>
          )}

          {usuariosFiltrados.length === 0 && (
            <EstadoVacio
              opacidad={opacidad}
              icono={
                <IconoVacio
                  size={100}
                  color='#D922AC'
                  strokeWidth={1.5}
                />
              }
              texto={textoVacioActual}
              gap={8}
            />
          )}

          {esAdmin && esEspecialista && (
            <BotonFlotante
              texto='Especialista'
              onPress={() => router.push({
                pathname: '/registro',
                params: { rol: 'especialista' }
              })}
              icono={IconPlus}
              iconSize={32}
              strokeWidth={2.2}
              bottom={insets.bottom + 50}
              gap={4}
            />
          )}

          <ModalAdmin
            visible={usuarioSeleccionado !== null && modalInfoVisible}
            elementoSeleccionado={usuarioSeleccionado}
            tituloModal={rolPanelTexto}
            nombre={nombreSeleccionado}
            iconoPresentacion={obtenerIconoUsuario(35, '#FFFFFF', 1.5)}
            etiquetaDatoLargo='Correo:'
            contenidoDatoLargo={usuarioSeleccionado?.correo ?? ''}
            etiquetaPrimerDatoCorto='Teléfono:'
            primerDatoCorto={usuarioSeleccionado?.numero_telefono ?? ''}
            tamañoTextoCorto={14}
            iconoPrimerDatoCorto={obtenerIconoDato(IconPhone)}
            etiquetaSegundoDatoCorto='Nacimiento:'
            segundoDatoCorto={fechaNacimientoSeleccionado}
            iconoSegundoDatoCorto={obtenerIconoDato(IconCalendarEvent)}
            etiquetaTercerDatoCorto={esEspecialista ? 'Especialidades:' : ''}
            tercerDatoCorto={especialidadesTexto || 'Sin especialidad.'}
            condicionBotonesModal={false}
            esAdmin={esAdmin}
            alCerrar={cerrarModalInfo}
            alPresionarCerrar={cerrarModalInfo}
            alPresionarAgendar={() => { }}
            alPresionarEspecialidades={esEspecialista
              ? irAEspecialidades
              : undefined
            }
            alPresionarHabilitar={() => abrirConfirmacion(
              usuarioSeleccionado?.estado === 'activo'
                ? 'inhabilitar'
                : 'habilitar'
            )}
            alPresionarEliminar={() => abrirConfirmacion('eliminar')}
          />

          {esAdmin && (
            <ModalModificar
              visible={accionModificar !== '' && modalConfirmacionVisible}
              accion={accionModificar}
              adjetivo='este'
              nombre={rolPanelTexto}
              advertencia={
                accionModificar === 'eliminar'
                  ? 'Si confirmas, no podrás recuperarlo.'
                  : ''
              }
              textoConfirmar={procesandoAccion
                ? textoAccionActual?.confirmando
                : undefined
              }
              alCerrar={() => {
                if (procesandoAccion) return;
                setAccionModificar('');
                setModalConfirmacionVisible(false);
                setModalInfoVisible(true);
              }}
              alConfirmar={() => {
                if (usuarioSeleccionado !== null) {
                  confirmarAccion(usuarioSeleccionado);
                }
              }}
            />
          )}

          <ModalMensaje
            visible={modalMensajeVisible}
            titulo={tituloError || `No se pudo ${accionModificar}.`}
            mensaje={mensajeError}
            alCerrar={() => {
              setModalMensajeVisible(false);
              setMensajeError('');
              setTituloError('');

              // Solo se vuelve al modal si el error fue de una acción
              if (accionModificar) setModalInfoVisible(true);
            }}
          />

          <ModalExito
            visible={modalExitoVisible}
            mensaje={textoAccionActual?.exito ?? ''}
            onClose={() => {
              setModalExitoVisible(false);
              setAccionModificar('');
              setUsuarioSeleccionado(null);
              cargarUsuarios();
            }}
          />
        </>
      )}
    </SafeAreaView>
  );
};

export default PantallaUsuarios;
