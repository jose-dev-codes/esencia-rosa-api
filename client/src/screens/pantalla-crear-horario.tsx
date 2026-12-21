import {
  Animated,
  TouchableOpacity,
  ScrollView,
  Text,
  View
} from 'react-native';
import {
  router,
  useLocalSearchParams,
  useFocusEffect
} from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useState, useRef, useEffect, useCallback } from 'react';
import MaskedView from '@react-native-masked-view/masked-view';

import {
  IconAlertTriangle,
  IconCheck,
  IconChevronDown,
  IconMinus,
  IconSun
} from '@tabler/icons-react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import {
  formatearHora12,
  limpiarCampos,
  buscarEspecialista,
  generarHoras
} from '@/utils/formulario-utilidades';
import { obtenerDiasSemana } from '@/utils/calendario-utilidades';
import { listarUsuarios } from '@/services/usuario-servicio';
import {
  crearOActualizarHorario,
  listarHorariosPorEspecialista,
  obtenerInfoLocal
} from '@/services/horarios-servicio';
import { obtenerRol } from '@/services/sesion-servicio';
import { validarHorario } from '@/validators/horario-validador';

import Boton from '@/components/boton';
import ModalEspecialistas from '@/components/modal-especialistas';
import MensajeError from '@/components/mensaje-error';
import Encabezado from '@/components/encabezado';
import PantallaCarga from '@/components/pantalla-carga';
import SelectorDesplegable from '@/components/selector-desplegable';
import ModalSelector from '@/components/modal-selector';
import ModalModificar from '@/components/modal-modificar';
import BarraScroll from '@/components/barra-scroll';

import type { Especialista } from '@/services/horarios-servicio';
import type {
  InfoLocal,
  DiaSeleccionado,
  RegistroHorarioParcial
} from '@/types/horarios';

import { crearHorarioStyle } from '@/styles/crear-horario-styles';
import { campoFormularioStyles } from '@/styles/campo-formulario-styles';
import { inicioStyles } from '@/styles/inicio-styles';
import { citasStyles } from '@/styles/citas-styles';
import { horariosStyles } from '@/styles/horarios-styles';

const PantallaCrearHorario = () => {
  const { id_especialista } = useLocalSearchParams();

  const [idEspecialista, setIdEspecialista] = useState('');
  const [rol, setRol] = useState('');
  const [especialistas, setEspecialistas] = useState<Especialista[]>([]);
  const [cargando, setCargando] = useState(true);
  const [diasSeleccionados, setDiasSeleccionados] = useState<DiaSeleccionado[]>([]);
  const [campoHora, setCampoHora] = useState<'horaInicio' | 'horaFin'>('horaInicio');
  const [infoLocal, setInfoLocal] = useState<InfoLocal | null>(null);
  const [altoVentana, setAltoVentana] = useState(0);
  const [altoContenido, setAltoContenido] = useState(0);
  const [modalEspecialistaVisible, setModalEspecialistaVisible] = useState(false);
  const [modalHoraVisible, setModalHoraVisible] = useState(false);
  const [modalInfoLocalVisible, setModalInfoLocalVisible] = useState(false);
  const [diasExpandidos, setDiasExpandidos] = useState<RegistroHorarioParcial[]>([]);
  const [registrosParciales, setRegistrosParciales] =
    useState<RegistroHorarioParcial[]>([]);
  const [diasRegistrados, setDiasRegistrados] = useState<RegistroHorarioParcial[]>([]);
  const [registrosExtra, setRegistrosExtra] = useState<number[]>([])
  const [registrando, setRegistrando] = useState(false);
  const [registroExitoso, setRegistroExitoso] = useState(false);
  const [diaModal, setDiaModal] = useState<DiaSeleccionado | null>(null);

  const primeraCarga = useRef(true);
  // La primera vez ya cargó en el efecto inicial, no se repite
  const primerFoco = useRef(true);

  // Evita que el redireccionamiento se ejecute 2 veces en dev
  const yaRedirigio = useRef(false);

  const posicionScroll = useRef(new Animated.Value(0)).current;

  const { diasSemana, diasFinde } = obtenerDiasSemana();
  const todosLosDias = [...diasSemana, ...diasFinde];

  const obtenerRegistrosExtra = (
    registros: RegistroHorarioParcial[],
    diaSemana: number
  ) => {
    const registrosExtra: number[] = [];

    if (registros.length <= 1) return registrosExtra;

    registros.forEach(registro => {
      if (registro.dia_semana !== diaSemana && registro.dia_semana !== undefined)
      registrosExtra.push(registro.dia_semana);
    });
    return registrosExtra;
  };

  const buscarRegistroDias = (
    registros: RegistroHorarioParcial[], diaSemana: number
  ) => {
    return registros.find((registro) => registro.dia_semana === diaSemana);
  };

  const obtenerHoras = (diaSemana?: number) => {
    if (!infoLocal) return [];

    // Finde abre y cierra distinto a semana
    const esFinde = diaSemana === 6 || diaSemana === 7;

    const horaApertura = esFinde
      ? infoLocal?.hora_apertura_finde
      : infoLocal?.hora_apertura_semana;

    const horaCierre = esFinde
      ? infoLocal?.hora_cierre_finde
      : infoLocal?.hora_cierre_semana;

    return generarHoras(horaApertura, horaCierre);
  };

  const obtenerBorde = (diaTarjeta: number) => {
    const estaSeleccionado = diasSeleccionados.some((d) =>
      d.dia_semana === diaTarjeta
    );
    const diaEstaRegistrado = diasRegistrados.find((d) =>
      d.dia_semana === diaTarjeta
    );

    return !estaSeleccionado || diaEstaRegistrado
      ? 16
      : 0;
  };

  const asignarErrorRegistro = (dia: number, mensaje?: string) => {
    setRegistrosParciales((prev) => prev.map((registro) =>
      registro.dia_semana === dia
        ? { ...registro, error: mensaje }
        : registro
    ))
  };

  const limpiarErroresTarjeta = (
    campoHora: string,
    dia: number
  ) => {
    const campoError = campoHora === 'horaInicio'
      ? 'error_hora_inicio'
      : 'error_hora_fin';

    setRegistrosParciales((prev) => {
      const hayDos = prev.length > 1;
      return prev.map((registro) =>
        registro.dia_semana === dia
          ? {
            ...registro,
            [campoError]: undefined,
            error: hayDos ? registro.error : undefined
          }
          : registro
      )
    });
  };

  const quitarDia = (diaSemana: number) => {
    setDiasExpandidos((prev) => prev.filter((d) =>
      d.dia_semana !== diaSemana
    ));

    setDiasSeleccionados((prev) => prev.filter((d) =>
      d.dia_semana !== diaSemana
    ));

    setRegistrosParciales((prev) => prev
      .filter((registro) =>
        registro.dia_semana !== diaSemana
      )
      .map((registro) =>
        ({...registro, error: undefined})
      )
    );
  };

  const cargarHorarios = async (id: string) => {
    const resultado = await listarHorariosPorEspecialista(id);

    if (resultado && resultado.respuesta.ok) {
      setDiasRegistrados(resultado.datos);
    }
  };

  const guardarHorario = async (diaSemana: number) => {
    // Evita guardar 2 veces si se toca el botón rápido
    if (registrando) return;

    setRegistrando(true);
    setRegistroExitoso(false);

    if (registrosParciales.length > 1) {
      setRegistrosExtra(obtenerRegistrosExtra(registrosParciales, diaSemana));
      setRegistrosParciales((prev) => prev.map((r) => {
        if (r.dia_semana !== diaSemana) return r;

        return {
          ...r,
          error_hora_inicio: undefined,
          error_hora_fin: undefined,
          error: 'Tienes varios registros pendientes, selecciona solo 1.'
        };
      }));

      setRegistrando(false);
      return;
    }

    setRegistrosParciales((prev) => prev.map((registro) =>
      registro.dia_semana === diaSemana
        ? {
          ...registro,
          error: undefined,
          error_hora_inicio: undefined,
          error_hora_fin: undefined
        }
        : registro
    ));

    const registroActual = registrosParciales.find((registro) =>
      registro.dia_semana === diaSemana
    );

    const horaInicio = registroActual?.hora_inicio ?? '';
    const horaFin = registroActual?.hora_fin ?? '';

    const datosLimpios = limpiarCampos({
      horaFin,
      horaInicio
    });

    const erroresValidacion = validarHorario(
      idEspecialista,
      diaSemana.toString(),
      datosLimpios.horaInicio,
      datosLimpios.horaFin,
    );

    if (Object.keys(erroresValidacion).length > 0) {
      setRegistrosParciales((prev) => prev.map((r) => {
        if (r.dia_semana !== diaSemana) return r;

        return {
          ...r,
          error_hora_inicio: erroresValidacion.horaInicio,
          error_hora_fin: erroresValidacion.horaFin,
        };
      }));
      setRegistrando(false);
      return;
    }

    try {
      const resultado = await crearOActualizarHorario(
        idEspecialista,
        diaSemana.toString(),
        datosLimpios.horaInicio,
        datosLimpios.horaFin
      );

      if (resultado && !resultado.respuesta.ok) {
        setRegistrando(false);
        asignarErrorRegistro(diaSemana, resultado.datos.error);
        return;
      }

      if (resultado?.respuesta.ok) {
        setRegistrando(false);
        setRegistroExitoso(true);

        setTimeout(() => {
          setDiasRegistrados((prev) => [...prev, registroActual ?? {}]);
          setDiasExpandidos([]);
          setDiasSeleccionados([]);
          setRegistrosParciales([]);
          setRegistroExitoso(false);
        }, 1500);
      }

    } catch (error) {
      setRegistrando(false);
      console.error('No se pudo conectar con el servidor.', error);
      asignarErrorRegistro(diaSemana, 'No se pudo conectar con el servidor.');
    }
  };

  const cargarInfoLocal = async () => {
    const resultado = await obtenerInfoLocal();

    if (resultado?.datos) {
      setInfoLocal(resultado.datos);
      return;
    }

    // Respondió bien pero sin info, toca crearla primero
    if (resultado?.respuesta.ok) {
      setModalInfoLocalVisible(true);
    }
  };

  const cargarEspecialistas = async () => {
    const resultado = await listarUsuarios('especialista', 'activo');

    if (resultado && resultado.respuesta.ok) {
      setEspecialistas(resultado.datos.usuarios);
    }
  };

  useEffect(() => {
    const verificarRol = async () => {
      const rol = await obtenerRol();
      setRol(rol);

      // Sin pila detrás, back() deja en blanco,
      // por eso se borra todo y se va a inicio
      if ((rol !== 'admin' || !id_especialista) && !yaRedirigio.current) {
        yaRedirigio.current = true;
        router.dismissAll();
        router.replace('/inicio');
      }
    };

    verificarRol();
  }, []);

  useEffect(() => {
    // Sin rol admin no se carga nada, la pantalla ya va a salir
    if (rol !== 'admin') return;

    // Sin id no hay nada que cargar
    if (!id_especialista) {
      primeraCarga.current = false;
      setCargando(false);
      return;
    }

    setIdEspecialista(id_especialista.toString());
    setCargando(true);

    Promise.all([
      cargarEspecialistas(),
      cargarHorarios(id_especialista.toString()),
      cargarInfoLocal(),
    ]).finally(() => setCargando(false));
  }, [rol]);

  // Al volver de crear info local, se recarga para tener horas
  useFocusEffect(
    useCallback(() => {
      if (primerFoco.current) {
        primerFoco.current = false;
        return;
      }

      cargarInfoLocal();
    }, [])
  );

  useEffect(() => {
    if (!idEspecialista) return;

    // La primera vez ya cargó desde Horarios, no se recarga
    if (primeraCarga.current) {
      primeraCarga.current = false;
      return;
    }

    setDiasExpandidos([]);
    setDiasSeleccionados([]);
    setRegistrosParciales([]);
    setRegistrosExtra([]);
    cargarHorarios(idEspecialista);
  }, [idEspecialista]);

  const tituloModalHora = campoHora === 'horaInicio'
    ? `Hora inicio - ${diaModal?.nombre?.toLowerCase()}`
    : `Hora fin - ${diaModal?.nombre?.toLowerCase()}`;

  const nombreEspecialista = idEspecialista
    ? buscarEspecialista(especialistas, idEspecialista)
    : 'Selecciona un especialista';

  const iconoModalHora = campoHora === 'horaInicio'
    ? <MaterialCommunityIcons
        name='clock-start'
        size={20}
        color='#D922AC'
      />
    : <MaterialCommunityIcons
        name='clock-end'
        size={20}
        color='#D922AC'
      />

  return (
    <SafeAreaView style={inicioStyles.areaSegura}>
      {cargando ? (
        <PantallaCarga />
      ) : (
        <>
          <View style={inicioStyles.encabezado}>
            <Encabezado
              titulo='Nuevo horario'
              mostrarAtras
            />
          </View>

          <View style={horariosStyles.selector}>
            <SelectorDesplegable
              etiqueta='Especialista'
              icono='account-outline'
              valor={nombreEspecialista}
              marginBottom={16}
              fontSize={15}
              alPresionar={() => {
                setModalEspecialistaVisible(true);
              }}
            />
          </View>

          <View style={citasStyles.contenedorCita}>
            <View style={crearHorarioStyle.contenedorTexto}>
              <Text
                style={[
                  inicioStyles.tituloSeccion,
                  { fontSize: 16, lineHeight: 20, marginBottom: 8 }
                ]}
              >
                Días de semana
              </Text>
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
                  {todosLosDias.map((dia) => {
                    const registro = buscarRegistroDias(
                      registrosParciales, dia.dia_semana ?? 0
                    );
                    const estaRegistrado = diasRegistrados.find((d) =>
                      d.dia_semana === dia.dia_semana
                    );
                    const tieneRegistroParcial = !!registro;
                    const esExtra = registrosExtra.includes(dia.dia_semana);
                    const registroDia = registro;
                    const bordeTarjeta = obtenerBorde(dia.dia_semana);
                    const esDiaSeleccionado =
                      diasSeleccionados.some((d) =>
                        d.dia_semana === dia.dia_semana);
                    const esDiaExpandido = diasExpandidos.some((d) =>
                      d.dia_semana === dia.dia_semana);

                    return (
                      <View
                        style={crearHorarioStyle.contenedorTarjetas}
                        key={dia.dia_semana}
                      >
                        <View
                          style={[
                            crearHorarioStyle.tarjetaDiaSemana,
                            {
                              borderBottomLeftRadius: bordeTarjeta,
                              borderBottomRightRadius: bordeTarjeta
                            }
                          ]}
                        >
                          <TouchableOpacity
                            style={{ padding: 11 }}
                            onPress={() => {
                              if (estaRegistrado) return;

                              if (esExtra) {
                                setRegistrosExtra([]);
                                quitarDia(dia.dia_semana);
                                return;
                              }

                              if (esDiaSeleccionado) {
                                quitarDia(dia.dia_semana);
                                return;
                              }

                              if (
                                registrosParciales.length >= 2 &&
                                !tieneRegistroParcial
                              ) return;

                              setDiasSeleccionados((prev) => [...prev, dia]);
                              setDiasExpandidos((prev) => [...prev, dia]);

                              setRegistrosParciales((prev) => {
                                if (prev.length === 1) {
                                  return [
                                    ...prev,
                                    {
                                      dia_semana: dia.dia_semana,
                                      error: 'Desmarca una para continuar'
                                    }
                                  ];
                                }
                                return [...prev, { dia_semana: dia.dia_semana }];
                              });
                            }}
                          >
                            <View style={crearHorarioStyle.filaDato}>
                              <View
                                style={[
                                  crearHorarioStyle.checkBox,
                                  esExtra
                                    ? { borderColor: '#D63031' }
                                    : null
                                ]}
                              >
                                {esDiaSeleccionado && !estaRegistrado &&
                                  !esExtra && (
                                  <View style={crearHorarioStyle.fondoCheckIcono}>
                                    <IconChevronDown
                                      size={20}
                                      color='#FFFFFF'
                                      strokeWidth={2.8}
                                    />
                                  </View>
                                )}

                                {estaRegistrado && (
                                  <View style={crearHorarioStyle.fondoCheckIcono}>
                                    <IconCheck
                                      size={20}
                                      color='#FFFFFF'
                                      strokeWidth={3}
                                    />
                                  </View>
                                )}

                                {tieneRegistroParcial && !estaRegistrado &&
                                  (!esDiaExpandido || esExtra) && (
                                  <View
                                    style={[
                                      crearHorarioStyle.fondoCheckIcono,
                                      esExtra
                                        ? { backgroundColor: '#D63031' }
                                        : null
                                    ]}>
                                    <IconMinus
                                      size={20}
                                      color='#FFFFFF'
                                      strokeWidth={3}
                                    />
                                  </View>
                                )}
                              </View>
                              <Text style={crearHorarioStyle.tituloTarjetaDia}>
                                {dia.nombre}
                              </Text>

                              {!esExtra && (
                                <IconSun
                                  size={25}
                                  color="#E42BB8"
                                  strokeWidth={2.2}
                                />
                              )}

                              {esExtra && (
                                <IconAlertTriangle
                                  size={25}
                                  color='#D63031'
                                  strokeWidth={2.2}
                                />
                              )}
                            </View>
                          </TouchableOpacity>
                        </View>

                        {esDiaExpandido && (
                          <View style={crearHorarioStyle.tarjetExpandida}>
                            <View style={crearHorarioStyle.contenedorSelectores}>
                              <View style={{ flex: 1 }}>
                                <SelectorDesplegable
                                  etiqueta='Hora inicio'
                                  valor={registroDia?.hora_inicio
                                    ? formatearHora12(registroDia.hora_inicio)
                                    : 'HH:MM'
                                  }
                                  error={registro?.error_hora_inicio}
                                  marginBottom={0}
                                  fontSize={15}
                                  borderWidth={1.5}
                                  tieneValor={!!registroDia?.hora_inicio}
                                  mostrarError={false}
                                  alPresionar={() => {
                                    setModalHoraVisible(true);
                                    setCampoHora('horaInicio');
                                    setDiaModal(dia);
                                    limpiarErroresTarjeta(
                                      'horaInicio', dia.dia_semana ?? 0
                                    )
                                  }}
                                />
                              </View>

                              <View style={{ flex: 1 }}>
                                <SelectorDesplegable
                                  etiqueta='Hora fin'
                                  valor={registroDia?.hora_fin
                                    ? formatearHora12(registroDia.hora_fin)
                                    : 'HH:MM'
                                  }
                                  error={registro?.error_hora_fin}
                                  marginBottom={0}
                                  fontSize={15}
                                  borderWidth={1.5}
                                  tieneValor={!!registroDia?.hora_fin}
                                  mostrarError={false}
                                  alPresionar={() => {
                                    setModalHoraVisible(true);
                                    setCampoHora('horaFin');
                                    setDiaModal(dia);
                                    limpiarErroresTarjeta(
                                      'horaFin', dia.dia_semana ?? 0
                                    )
                                  }}
                                />
                              </View>
                            </View>

                            {registro?.error_hora_inicio && (
                              <Text
                                style={[
                                  campoFormularioStyles.mensajeError,
                                  { marginBottom: 0 }
                                ]}>
                                • {registro?.error_hora_inicio}
                              </Text>
                            )}
                            {registro?.error_hora_fin && (
                              <Text
                                style={[campoFormularioStyles.mensajeError,
                                { marginBottom: 0 }]}>
                                • {registro?.error_hora_fin}
                              </Text>
                            )}
                            {registro?.error && (
                              <View style={{paddingTop: 10}}>
                                <MensajeError mensaje={registro.error} />
                              </View>
                            )}

                            <View style={{ marginTop: 15 }}>
                              <Boton
                                texto={registrando
                                  ? 'Registrando...'
                                  : registroExitoso
                                    ? '¡Registrado!'
                                    : 'Registrar horario'
                                }
                                onPress={() => {
                                  guardarHorario(dia.dia_semana ?? 0);
                                }}
                                sinSombra
                              />
                            </View>
                          </View>
                        )}
                      </View>
                    );
                  })}
                </ScrollView>
                {altoContenido > altoVentana + 25 && (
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
        </>
      )}

      <ModalEspecialistas
        visible={modalEspecialistaVisible}
        alCerrar={() => setModalEspecialistaVisible(false)}
        especialistas={especialistas}
        alSeleccionar={(id) => {
          setIdEspecialista(id);
        }}
      />

      <ModalSelector
        visible={modalHoraVisible}
        titulo={tituloModalHora}
        listaDatos={obtenerHoras(diaModal?.dia_semana)}
        formatear={formatearHora12}
        alCerrar={() => setModalHoraVisible(false)}
        icono={iconoModalHora}
        alSeleccionar={(hora) => {
          setRegistrosParciales((prev) => {
            const hayDos = prev.length > 1;
            return prev.map((registro) =>
              registro.dia_semana === diaModal?.dia_semana
                ? {
                  ...registro,
                  [campoHora === 'horaInicio'
                    ? 'hora_inicio'
                    : 'hora_fin'
                  ]: hora,
                  error: hayDos ? registro.error : undefined
                }
                : registro
            );
          });
        }}
      />

      <ModalModificar
        visible={modalInfoLocalVisible}
        accion='crear'
        nombre='info local'
        adjetivo='la'
        sinMensaje
        advertencia='No hay información del local, regístrala para continuar.'
        alCerrar={() => setModalInfoLocalVisible(false)}
        alConfirmar={() => {
          setModalInfoLocalVisible(false);
          router.push('/gestionar-info-local');
        }}
      />
    </SafeAreaView>
  );
};

export default PantallaCrearHorario;
