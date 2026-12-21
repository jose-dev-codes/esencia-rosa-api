import { useCallback, useRef, useEffect, useState } from "react";
import {
  Animated,
  ScrollView,
  Text,
  View
} from 'react-native';

import type { Usuario } from "@/types/usuarios";

import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  listarUsuarios,
  eliminarUsuario,
  habilitarUsuario,
  inhabilitarUsuario
} from "@/services/usuario-servicio";
import { usuariosStyles } from "@/styles/usuarios-styles";
import { LinearGradient } from "expo-linear-gradient";
import MaskedView from "@react-native-masked-view/masked-view";
import {
  IconCalendarEvent,
  IconPhone,
  IconUserStar,
  IconPlus,
  IconUsersGroup,
  IconUser
} from '@tabler/icons-react-native';

import { obtenerRol } from "@/services/sesion-servicio";
import { formatearFecha } from "@/utils/formulario-utilidades";

import BotonTarjeta from "@/components/boton-tarjeta";
import Encabezado from "@/components/encabezado";
import BarraBusqueda from "@/components/barra-busqueda";
import ModalExito from "@/components/modal-exito";
import PantallaCarga from "@/components/pantalla-carga";
import PestaniaFiltro from "@/components/pestania-filtro";
import ModalModificar from "@/components/modal-modificar";
import EstadoVacio from "@/components/estado-vacio";
import ModalAdmin from "@/components/modal-admin";
import ModalMensaje from "@/components/modal-mensaje";
import BotonFlotante from "@/components/boton-flotante";
import BarraScroll from "@/components/barra-scroll";

import { citasStyles } from "@/styles/citas-styles";
import { serviciosStyles } from "@/styles/servicios-styles";
import { obtenerServiciosPorEspecialista } from "@/services/servicio-servicio";

const PantallaUsuarios = () => {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [rolUsuario, setRolUsuario] = useState('');
  const [altoContenido, setAltoContenido] = useState(0);
  const [altoVentana, setAltoVentana] = useState(0);
  const [modalVisible, setModalVisible] = useState(false);
  const [usuarioSeleccionado, setUsuarioSeleccionado] = useState<Usuario | null>(null);
  const [modalInfoVisible, setModalInfoVisible] = useState(false);
  const [modalConfirmacionVisible, setModalConfirmacionVisible] = useState(false);
  const [accionModificar, setAccionModificar] = useState('');
  const [mensajeError, setMensajeError] = useState('');
  const [modalMensajeVisible, setModalMensajeVisible] = useState(false);
  const [pestania, setPestania] = useState('activo');
  const [busqueda, setBusqueda] = useState('');
  const [especialidadesTexto, setEspecialidadesTexto] = useState('');
  const [cargando, setCargando] = useState(true);

  const insets = useSafeAreaInsets();
  const opacidad = useRef(new Animated.Value(1)).current;
  const posicionScroll = useRef(new Animated.Value(0)).current;
  const { rol: rolPanel } = useLocalSearchParams();

  const yaCargo = useRef(false);

  const cambiarPestania = (nuevaPestania: string) => {
    if (nuevaPestania === pestania) return;

    Animated.timing(opacidad, {
      toValue: 0,
      duration: 7,
      useNativeDriver: true
    }).start(() => {
      setPestania(nuevaPestania);
    });
  };

  const cargarUsuarios = async () => {
    if (!yaCargo.current) setCargando(true);

    const resultado = await listarUsuarios(rolPanel.toString(), pestania);

    if (resultado?.respuesta.ok) {
      setUsuarios(resultado.datos.usuarios);
    }

    yaCargo.current = true;
    setCargando(false);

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
    if (!usuarioSeleccionado) return null;

    const id = usuarioSeleccionado?.id_usuario.toString() ?? '';
    const especialidades = await obtenerServiciosPorEspecialista(id);

    if (especialidades?.respuesta.ok) {
      const nombres = especialidades.datos
        .map((s: { nombre: string }) => s.nombre)
        .join(' - ');
      setEspecialidadesTexto(nombres);
    }
  };

  // Muestra la confirmación para eliminar el usuario seleccionado.
  const confirmarAccion = async (usuario: Usuario) => {
    const id = Number(usuario?.id_usuario.toString() ?? '');
    const resultado = accionModificar === 'inhabilitar'
      ? await inhabilitarUsuario(id)
      : accionModificar === 'eliminar'
        ? await eliminarUsuario(id)
        : await habilitarUsuario(id);

    if (resultado?.respuesta.ok) {
      setModalVisible(true);
      return;
    }

    setMensajeError(resultado?.datos.error ?? 'No se pudo completar la acción.');
    setModalMensajeVisible(true);
  };

  const mostrarConfirmacion = (usuario: Usuario) => {
    setUsuarioSeleccionado(usuario);
    setModalConfirmacionVisible(true);
  };

  // Actualiza el listado cada vez que la pantalla recibe el foco.
  useFocusEffect(
    useCallback(() => {
      cargarUsuarios();
    }, [rolPanel, pestania])
  );

  useEffect(() => {
    const verificarRol = async () => {
      const rol = await obtenerRol();
      setRolUsuario(rol);
    };

    verificarRol();
  }, []);

  useEffect(() => {
    if (modalInfoVisible) {
      cargarEspecialidades();
    }
  }, [modalInfoVisible]);

  // Filtra por búsqueda, rol y estado ya vienen filtrados del back
  const usuariosFiltrados = usuarios.filter((usuario) => {
    const busquedaMinuscula = busqueda.toLocaleLowerCase();

    return usuario.nombres.toLowerCase().includes(busquedaMinuscula) ||
      usuario.apellidos.toLowerCase().includes(busquedaMinuscula) ||
      usuario.correo.toLowerCase().includes(busquedaMinuscula);
  })

  const obtenerTexto = () => {
    if (busqueda !== '') {
      return "¡No hay resultados!"
    }

    if (pestania === 'activo') {
      return rolPanel === 'especialista'
        ? '¡No hay especialistas activos!'
        : '¡No hay clientes activos!'
    }

    if (pestania === 'inactivo') {
      return rolPanel === 'especialista'
        ? '¡No hay especialistas inactivos!'
        : '¡No hay clientes inactivos!'
    }

    return '!No hay resultados!'
  };

  const nombreCorto = (nombre: string) => (nombre ?? '').split(' ')[0];

  return (
    <SafeAreaView style={usuariosStyles.areaSegura}>
      {cargando && usuarios.length === 0 ? (
        <PantallaCarga />
      ) : (
        <>
          <View style={usuariosStyles.encabezado}>
            <Encabezado titulo={rolPanel === 'especialista'
                ? 'Especialistas'
                : 'Clientes'
              }
              mostrarAtras
            />
          </View>

          <View  style={{marginTop: 20, marginHorizontal: 20}}>
            <BarraBusqueda
              value={busqueda}
              placeholder={`Buscar ${
                rolPanel === 'especialista'
                  ? 'especialistas'
                  : 'clientes'
                } ${pestania === 'activo'
                  ? 'activos'
                  : 'inactivos'
                }...`}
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
                    {usuariosFiltrados.map((usuario) => (
                      <View
                        key={usuario.id_usuario}
                        style={[
                          usuariosStyles.tarjeta,
                          usuario.estado === 'inactivo' &&
                          serviciosStyles.servicioInactivo
                        ]}
                      >
                        <View style={usuariosStyles.encabezadoTarjeta}>
                          {rolPanel === 'especialista'
                            ? <IconUserStar
                                size={30}
                                color={usuario.estado === 'inactivo'
                                  ? '#A8A8A8'
                                  : '#D922AC'
                                }
                                strokeWidth={1.7}
                              />
                            : <IconUser
                                size={30}
                                color={usuario.estado === 'inactivo'
                                  ? '#A8A8A8'
                                  : '#D922AC'
                                }
                                strokeWidth={1.7}
                              />
                          }

                          <View
                            style={{
                              flexDirection: 'row',
                              flexWrap: 'wrap',
                              flex: 1
                            }}
                          >
                            <Text
                              style={[
                                usuariosStyles.nombre,
                                usuario.estado === 'inactivo' &&
                                serviciosStyles.textoInactivo
                              ]}
                            >
                              {nombreCorto(usuario.nombres)} {usuario.apellidos}
                            </Text>
                          </View>
                        </View>

                        <View
                          style={[
                            usuariosStyles.separador,
                            usuario.estado === 'inactivo' &&
                            { backgroundColor: '#A8A8A8' }
                          ]}
                        />

                        <View style={usuariosStyles.contenedorTarjeta}>
                          <View style={usuariosStyles.filaDatos}>
                            <View style={usuariosStyles.contenedorTextoTarjeta}>
                              <Text
                                style={[
                                  usuariosStyles.etiqueta,
                                  usuario.estado === 'inactivo' &&
                                  serviciosStyles.textoInactivo
                                ]}
                              >
                                Rol:
                              </Text>

                              <Text
                                style={[
                                  usuariosStyles.dato,
                                  usuario.estado === 'inactivo' &&
                                  serviciosStyles.textoInactivo
                                ]}
                              >
                                {usuario.rol}
                              </Text>
                            </View>

                            <View style={usuariosStyles.contenedorTextoTarjeta}>
                              <Text
                                style={[
                                  usuariosStyles.etiqueta,
                                  usuario.estado === 'inactivo' &&
                                  serviciosStyles.textoInactivo
                                ]}
                              >
                                Estado:
                              </Text>

                              <Text
                                style={[
                                  usuariosStyles.dato,
                                  usuario.estado === 'inactivo' &&
                                  serviciosStyles.textoInactivo
                                ]}
                              >
                                {usuario.estado}
                              </Text>
                            </View>
                          </View>

                          <View style={{flex: 1, justifyContent: 'center'}}>
                            <BotonTarjeta
                              texto='Administrar'
                              borderColor={
                                usuario.estado === 'inactivo'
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
                    ))}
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
              icono={ rolPanel === 'especialista'
                ? <IconUserStar
                    size={100}
                    color='#D922AC'
                    strokeWidth={1.5}
                  />
                : <IconUsersGroup
                    size={100}
                    color='#D922AC'
                    strokeWidth={1.5}
                  />
              }
              texto={obtenerTexto()}
              gap={8}
            />
          )}

          {rolUsuario === 'admin' && rolPanel === 'especialista' && (
            <BotonFlotante
              texto='Especialista'
              onPress={() => router.push('/registro')}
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
            tituloModal={rolPanel.toString()}
            nombre={
              `${usuarioSeleccionado?.nombres} ${usuarioSeleccionado?.apellidos}`
            }
            iconoPresentacion={
              <IconUserStar
                size={35}
                color='#FFFFFF'
                strokeWidth={1.5}
              />
            }
            etiquetaDatoLargo='Correo:'
            contenidoDatoLargo={usuarioSeleccionado?.correo ?? ''}
            etiquetaPrimerDatoCorto='Teléfono:'
            primerDatoCorto={usuarioSeleccionado?.numero_telefono ?? ''}
            tamañoTextoCorto={14}
            iconoPrimerDatoCorto={
              <IconPhone
                size={23}
                color={usuarioSeleccionado?.estado === 'inactivo'
                  ? '#A8A8A8'
                  : '#E42BB8'
                }
                strokeWidth={1.6}
              />
            }
            etiquetaSegundoDatoCorto='Nacimiento:'
            segundoDatoCorto={
              formatearFecha(usuarioSeleccionado?.fecha_nacimiento ?? '')
            }
            iconoSegundoDatoCorto={
              <IconCalendarEvent
                size={23}
                color={usuarioSeleccionado?.estado === 'inactivo'
                  ? '#A8A8A8'
                  : '#E42BB8'
                }
                strokeWidth={1.6}
              />
            }
            etiquetaTercerDatoCorto={rolPanel === 'especialista'
              ? 'Especialidades:'
              : ''}
            tercerDatoCorto={especialidadesTexto || 'Sin especialidad.'}
            condicionBotonesModal={false}
            esAdmin={rolUsuario === 'admin'}
            alCerrar={() => setUsuarioSeleccionado(null)}
            alPresionarCerrar={() => {
              setUsuarioSeleccionado(null);
              setModalInfoVisible(false);
              setEspecialidadesTexto('');
            }}
            alPresionarAgendar={() => { }}
            alPresionarHabilitar={() => {
              if (usuarioSeleccionado !== null) {
                setModalInfoVisible(false);

                usuarioSeleccionado.estado === 'activo'
                  ? setAccionModificar('inhabilitar')
                  : setAccionModificar('habilitar')

                mostrarConfirmacion(usuarioSeleccionado);
              }
            }}
            alPresionarEliminar={() => {
              if (usuarioSeleccionado !== null) {
                setModalInfoVisible(false);
                setAccionModificar('eliminar');
                setModalConfirmacionVisible(true);
              }
            }}
          />

          {rolUsuario === 'admin' && (
            <ModalModificar
              visible={accionModificar !== '' && modalConfirmacionVisible}
              accion={accionModificar}
              adjetivo='este'
              nombre={rolPanel.toString()}
              advertencia={
                accionModificar === 'eliminar'
                  ? 'Si confirmas, no podrás recuperarlo.'
                  : ''
              }
              alCerrar={() => {
                setAccionModificar('');
                setModalConfirmacionVisible(false);
                setModalInfoVisible(true);
              }}
              alConfirmar={() => {
                if (usuarioSeleccionado !== null) {
                  setModalConfirmacionVisible(false);
                  confirmarAccion(usuarioSeleccionado);
                }
              }}
            />
          )}

          <ModalMensaje
            visible={modalMensajeVisible}
            titulo={`No se pudo ${accionModificar}.`}
            mensaje={mensajeError}
            alCerrar={() => {
              setModalMensajeVisible(false);
              setMensajeError('');
              setModalInfoVisible(true);
            }}
          />

          <ModalExito
            visible={modalVisible}
            mensaje={accionModificar === 'habilitar'
              ? 'Usuario habilitado correctamente.'
              : accionModificar === 'eliminar'
                ? 'Usuario eliminado correctamente.'
                : 'Usuario inhabilitado correctamente.'
            }
            onClose={() => {
              setModalVisible(false);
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
