import { Animated, View, Text, ScrollView } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState, useCallback, useRef, useEffect } from 'react';
import { useFocusEffect, router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import MaskedView from '@react-native-masked-view/masked-view';
import {
  IconCalendarUser,
  IconPlus,
} from '@tabler/icons-react-native';

import {
  listarHorariosPorEspecialista,
  eliminarHorario
} from '@/services/horarios-servicio';
import { listarUsuarios } from "@/services/usuario-servicio";
import {
  formatearHora12,
  buscarEspecialista
} from '@/utils/formulario-utilidades';
import { obtenerDiasSemana } from '@/utils/calendario-utilidades';
import { obtenerRol, obtenerIdUsuario } from '@/services/sesion-servicio';

import Encabezado from '@/components/encabezado';
import PantallaCarga from '@/components/pantalla-carga';
import BotonTarjeta from '@/components/boton-tarjeta';
import BotonFlotante from '@/components/boton-flotante';
import BarraScroll from '@/components/barra-scroll';
import EstadoVacio from '@/components/estado-vacio';
import ModalModificar from '@/components/modal-modificar';
import ModalMensaje from '@/components/modal-mensaje';
import ModalExito from '@/components/modal-exito';
import ModalEspecialistas from '@/components/modal-especialistas';
import SelectorDesplegable from '@/components/selector-desplegable';

import type { Especialista } from '@/services/horarios-servicio';
import type { Horario } from '@/types/horarios';

import { citasStyles } from '@/styles/citas-styles';
import { horariosStyles } from '@/styles/horarios-styles';

const PantallaHorarios = () => {
  const [idEspecialista, setIdEspecialista] = useState('');
  const [especialistas, setEspecialistas] = useState<Especialista[]>([]);
  const [horariosEspecialista, setHorariosEspecialista] = useState<Horario[]>([]);
  const [cargando, setCargando] = useState(true);
  const [rol, setRol] = useState('');
  const [altoContenido, setAltoContenido] = useState(0);
  const [altoVentana, setAltoVentana] = useState(0);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalEspecialistaVisible, setModalEspecialistaVisible] = useState(false);
  const [modalConfirmacionVisible, setModalConfirmacionVisible] = useState(false);
  const [mensajeError, setMensajeError] = useState('');
  const [modalMensajeVisible, setModalMensajeVisible] = useState(false);
  const [horarioSeleccionado, setHorarioSeleccionado] = useState<Horario | null>(null);

  const insets = useSafeAreaInsets();
  const yaCargo = useRef(false);
  // Evita que el redireccionamiento se ejecute 2 veces en dev
  const yaRedirigio = useRef(false);
  const primeraCarga = useRef(true);
  const idEspecialistaRef = useRef('');
  const opacidad = useRef(new Animated.Value(1)).current;
  const posicionScroll = useRef(new Animated.Value(0)).current;

  const { diasSemana, diasFinde } = obtenerDiasSemana();

  const todosLosDias = [...diasSemana, ...diasFinde];

  const tieneHorarios = horariosEspecialista.length > 0;

  const mostrarBarraScroll =
    tieneHorarios &&
    altoContenido > altoVentana + 25;

  const cargarHorarios = async (id: string) => {
    if (!id) return;

    // Solo la primera vez se muestra carga, al volver no parpadea
    if (!yaCargo.current) setCargando(true);

    const resultado = await listarHorariosPorEspecialista(id);

    if (resultado && resultado.respuesta.ok) {
      setHorariosEspecialista(resultado.datos);
    }

    yaCargo.current = true;
    setCargando(false);
  };

  const cargarEspecialistas = async () => {
    const resultado = await listarUsuarios('especialista', 'activo');

    if (resultado && resultado.respuesta.ok) {
      setEspecialistas(resultado.datos.usuarios);
    }
  };

  const confirmarEliminarHorario = async () => {
    if (rol !== 'admin') return;
    if (!horarioSeleccionado) return;

    const resultado = await eliminarHorario(
      idEspecialista,
      horarioSeleccionado.dia_semana.toString()
    );

    if (resultado?.respuesta.ok) {
      setModalVisible(true);
      return;
    }

    setMensajeError(
      resultado?.datos.error ?? 'No se pudo eliminar el horario'
    );

    setModalMensajeVisible(true);
  };

  const irAActualizarHorario = (horario: Horario) => {
    if (rol !== 'admin') return;

    router.push({
      pathname: '/actualizar-horario',
      params: {
        id_especialista: idEspecialista,
        dia_semana: horario.dia_semana,
        hora_inicio: horario.hora_inicio,
        hora_fin: horario.hora_fin
      }
    });
  };

  const irACrearHorario = () => {
    if (rol !== 'admin') return;

    router.push({
      pathname: '/crear-horario',
      params: idEspecialista
        ? { id_especialista: idEspecialista }
        : {}
    });
  };

  const obtenerNombreDia = (diaSemana: number) => {
    return todosLosDias.find((d) =>
      d.dia_semana === diaSemana
    )?.nombre;
  };

  useFocusEffect(
    useCallback(() => {
      const cargarPantalla = async () => {
        const rolActual = await obtenerRol();
        setRol(rolActual);

        // Sin pila detrás, back() deja en blanco,
        // por eso se borra todo y se va a inicio
        if (
          rolActual !== 'admin' &&
          rolActual !== 'especialista' &&
          !yaRedirigio.current
        ) {
          yaRedirigio.current = true;
          router.dismissAll();
          router.replace('/inicio');
          return;
        }

        if (rolActual === 'admin') {
          await cargarEspecialistas();
        }

        // Primera vez, todavía no hay seleccionado, se usa el del logueado
        if (!idEspecialistaRef.current) {
          const miId = await obtenerIdUsuario();
          const idActual = miId ? miId.toString() : '';
          if (miId) setIdEspecialista(idActual);
          await cargarHorarios(idActual);
          return;
        }

        // Al volver, se recarga el seleccionado, no el del logueado
        await cargarHorarios(idEspecialistaRef.current);
      };

      cargarPantalla();
    }, [])
  );

  useEffect(() => {
    if (!idEspecialista) return;

    // Guarda el id actual para que el focus lo vea aunque tenga []
    idEspecialistaRef.current = idEspecialista;

    // La primera vez ya cargó desde el focus, no se recarga
    if (primeraCarga.current) {
      primeraCarga.current = false;
      return;
    }

    cargarHorarios(idEspecialista);
  }, [idEspecialista]);

  return (
    <SafeAreaView style={citasStyles.areaSegura} edges={['top', 'bottom']}>
      {cargando ? (
        <PantallaCarga />
      ) : (
        <>
          <View
            style={[
              citasStyles.encabezado,
              rol === 'especialista' && {marginBottom: 12}
            ]}
          >
            <Encabezado
              titulo={rol === 'especialista'
                ? 'Mis horarios'
                : 'Horarios'
              }
              mostrarAtras
            />
          </View>

          {rol === 'admin' && (
            <View style={horariosStyles.selector}>
              <SelectorDesplegable
                etiqueta='Especialista'
                icono='account-outline'
                valor={idEspecialista
                  ? buscarEspecialista(especialistas, idEspecialista)
                  : 'Selecciona un especialista'
                }
                marginBottom={8}
                fontSize={15}
                alPresionar={() => {
                  setModalEspecialistaVisible(true);
                }}
              />
            </View>
          )}

          {tieneHorarios && (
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
                <View style={{
                  flex: 1,
                  position: 'relative'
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
                    contentContainerStyle={citasStyles.contenedor}
                  >
                    {horariosEspecialista.map((horario) => (
                      <View
                        key={horario.dia_semana}
                        style={horariosStyles.tarjeta}
                      >
                        <Text
                          style={horariosStyles.dia}
                        >
                          {obtenerNombreDia(horario.dia_semana)}
                        </Text>

                        <View style={horariosStyles.tabla}>
                          <View style={horariosStyles.filaTabla}>
                            <Text style={horariosStyles.celdaEncabezado}>
                              Inicio
                            </Text>
                            <Text style={horariosStyles.celdaEncabezado}>
                              Fin
                            </Text>
                          </View>
                          <View
                            style={[
                              horariosStyles.filaTabla,
                              { borderBottomWidth: 0 }
                            ]}
                          >
                            <Text style={horariosStyles.celda}>
                              {formatearHora12(horario.hora_inicio)}
                            </Text>
                            <Text style={horariosStyles.celda}>
                              {formatearHora12(horario.hora_fin)}
                            </Text>
                          </View>
                        </View>

                        {rol === 'admin' && (
                          <View style={horariosStyles.filaBotones}>
                            <BotonTarjeta
                              texto='Actualizar'
                              onPress={() => irAActualizarHorario(horario)}
                              flex={1}
                              paddingVertical={8}
                            />

                            <BotonTarjeta
                              texto='Eliminar'
                              onPress={() => {
                                setHorarioSeleccionado(horario);
                                setModalConfirmacionVisible(true);
                              }}
                              flex={1}
                              variante='peligro'
                              paddingVertical={8}
                            />
                          </View>
                        )}
                      </View>
                    ))}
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

          {!tieneHorarios && (
            <EstadoVacio
              opacidad={opacidad}
              icono={
                <IconCalendarUser
                  size={100}
                  color='#D922AC'
                  strokeWidth={1.5}
                />
              }
              texto={!idEspecialista
                ? 'Aquí aparecerán los horarios.'
                : '¡Especialista sin horario asignado!'
              }
              gap={8}
            />
          )}

          {rol === 'admin' && (
            <BotonFlotante
              texto='Horario'
              onPress={irACrearHorario}
              icono={IconPlus}
              iconSize={32}
              strokeWidth={2.2}
              bottom={insets.bottom + 50}
            />
          )}

          {rol === 'admin' && (
            <ModalEspecialistas
              visible={modalEspecialistaVisible}
              alCerrar={() => setModalEspecialistaVisible(false)}
              especialistas={especialistas}
              alSeleccionar={(id) => {
                setIdEspecialista(id);
              }}
            />
          )}

          {rol === 'admin' && (
            <ModalModificar
              visible={modalConfirmacionVisible}
              accion={'eliminar'}
              nombre='horario'
              adjetivo='este'
              advertencia={'Si confirmas, no lo podrás recuperar.'}
              alCerrar={() => {
                setModalConfirmacionVisible(false);
                setHorarioSeleccionado(null);
              }}
              alConfirmar={() => {
                setModalConfirmacionVisible(false);
                confirmarEliminarHorario();
              }}
            />
          )}

          <ModalMensaje
            visible={modalMensajeVisible}
            titulo={'No se pudo eliminar.'}
            mensaje={mensajeError}
            alCerrar={() => {
              setModalMensajeVisible(false);
              setMensajeError('');
              setHorarioSeleccionado(null);
            }}
          />

          <ModalExito
            visible={modalVisible}
            mensaje={'Horario eliminado correctamente.'}
            onClose={() => {
              setModalVisible(false);
              setHorarioSeleccionado(null);
              cargarHorarios(idEspecialista);
            }}
          />
        </>
      )}
    </SafeAreaView>
  );
};

export default PantallaHorarios;
