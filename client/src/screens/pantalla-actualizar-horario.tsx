import {
  KeyboardAvoidingView,
  ScrollView,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useEffect, useRef, useCallback} from 'react';
import { router, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import MaskedView from '@react-native-masked-view/masked-view';

import {
  buscarEspecialista,
  formatearHora,
  formatearHora12,
  generarHoras,
  limpiarCampos,
  limpiarError,
  limpiarErroresCampo
} from '@/utils/formulario-utilidades';
import {
  crearOActualizarHorario,
  obtenerInfoLocal
} from '@/services/horarios-servicio';
import { listarUsuarios } from '@/services/usuario-servicio';
import { obtenerDiasSemana } from '@/utils/calendario-utilidades';
import { obtenerRol } from '@/services/sesion-servicio';

import Encabezado from '@/components/encabezado';
import Boton from '@/components/boton';
import ModalExito from '@/components/modal-exito';
import MensajeError from '@/components/mensaje-error';
import PantallaCarga from '@/components/pantalla-carga';
import SelectorDesplegable from '@/components/selector-desplegable';
import ModalSelector from '@/components/modal-selector';
import ModalModificar from '@/components/modal-modificar';
import CampoInformativo from '@/components/campo-informativo';

import type { ErroresHorario, InfoLocal } from '@/types/horarios';
import type { Especialista } from '@/services/horarios-servicio';

import { registroStyles } from '@/styles/registro-styles';
import { validarHorario } from '@/validators/horario-validador';

const PantallaActualizarHorario = () => {
  const {
    id_especialista,
    dia_semana,
    hora_inicio,
    hora_fin
  } = useLocalSearchParams();

  const [idEspecialista, setIdEspecialista] = useState('');
  const [rol, setRol] = useState('');
  const [especialistas, setEspecialistas] = useState<Especialista[]>([]);
  const [diaSemana, setDiaSemana] = useState<number | null>(null);
  const [horaInicio, setHoraInicio] = useState<string>('');
  const [horaFin, setHoraFin] = useState<string>('');
  const [infoLocal, setInfoLocal] = useState<InfoLocal | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalInfoLocalVisible, setModalInfoLocalVisible] = useState(false);
  const [error, setError] = useState('');
  const [errores, setErrores] = useState<ErroresHorario>({});
  const [mostrarExito, setMostrarExito] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [campoHora, setCampoHora] = useState<'horaInicio' | 'horaFin'>('horaInicio');

  const { diasSemana, diasFinde } = obtenerDiasSemana();
  const todosLosDias = [...diasSemana, ...diasFinde];
  const diaSeleccionado = todosLosDias.find((dia) => dia.dia_semana === diaSemana);

  // Evita que el redireccionamiento se ejecute 2 veces en dev
  const yaRedirigio = useRef(false);

  // La primera vez ya cargó en el efecto inicial, no se repite
  const primerFoco = useRef(true);

  // Los datos ya vienen de Horarios, no se vuelven a pedir
  const cargarDatosIniciales = () => {
    const inicio = hora_inicio?.toString() ?? '';
    const fin = hora_fin?.toString() ?? '';

    setIdEspecialista(id_especialista?.toString() ?? '');
    setDiaSemana(Number(dia_semana ?? 0));
    setHoraInicio(inicio ? formatearHora(inicio) : '');
    setHoraFin(fin ? formatearHora(fin) : '');
  };

  const cargarEspecialistas = async () => {
    const resultado = await listarUsuarios('especialista', 'activo');

    if (resultado && resultado.respuesta.ok) {
      setEspecialistas(resultado.datos.usuarios);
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

  const titulosHora = {
    horaInicio: `Hora inicio - ${diaSeleccionado?.nombre?.toLowerCase() ?? ''}`,
    horaFin: `Hora fin - ${diaSeleccionado?.nombre?.toLowerCase() ?? ''}`
  };

  const alSeleccionarHora = (hora: string) => {
    if (campoHora === 'horaInicio') setHoraInicio(hora);
    if (campoHora === 'horaFin') setHoraFin(hora);

    setModalVisible(false);
  };

  const obtenerHoras = (dia?: number) => {
    if (!infoLocal) return [];

    // Finde abre y cierra distinto a semana
    const esFinde = dia === 6 || dia === 7;

    const horaApertura = esFinde
      ? infoLocal?.hora_apertura_finde
      : infoLocal?.hora_apertura_semana;

    const horaCierre = esFinde
      ? infoLocal?.hora_cierre_finde
      : infoLocal?.hora_cierre_semana;

    return generarHoras(horaApertura, horaCierre);
  };

  const guardarCambios = async () => {
    // Evita guardar 2 veces si se toca el botón rápido
    if (guardando) return;
    setGuardando(true);
    limpiarError(setError);
    setErrores({});

    const datosLimpios = limpiarCampos({
      horaInicio,
      horaFin
    });

    const dia = diaSemana?.toString() ?? '';

    const erroresValidacion = validarHorario(
      idEspecialista,
      dia,
      datosLimpios.horaInicio,
      datosLimpios.horaFin
    );

    if (Object.keys(erroresValidacion).length > 0) {
      setErrores(erroresValidacion);
      setGuardando(false);
      return;
    }

    try {
      const resultado = await crearOActualizarHorario(
        idEspecialista,
        dia,
        datosLimpios.horaInicio,
        datosLimpios.horaFin
      );

      if (resultado && !resultado.respuesta.ok) {
        setError(resultado.datos.error);
        return;
      }

      if (resultado?.respuesta.ok) {
        setMostrarExito(true);
      }

    } catch (error) {
      console.error('Error al conectar con el servidor.');
      setError('No se pudo conectar con el servidor.');
    } finally {
      setGuardando(false);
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

    // Sin id no hay nada que cargar, se muestra la pantalla
    // y no se queda en carga
    if (!id_especialista) {
      setCargando(false);
      return;
    }
    setCargando(true);
    Promise.all([
      cargarDatosIniciales(),
      cargarEspecialistas(),
      cargarInfoLocal()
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

  return (
    <SafeAreaView style={registroStyles.areaSegura}>
      {cargando ? (
        <PantallaCarga />
      ) : (
        <KeyboardAvoidingView
          style={registroStyles.vistaTeclado}
          behavior='padding'
        >
          <View style={registroStyles.encabezado}>
            <Encabezado
              titulo={'Actualizar horario'}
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
            <ScrollView
              style={{ paddingTop: 30 }}
              contentContainerStyle={registroStyles.contenedor}
              keyboardShouldPersistTaps='handled'
            >
              <CampoInformativo
                etiqueta='Especialista'
                valor={especialistas.length > 0
                  ? buscarEspecialista(especialistas, idEspecialista)
                  : 'Cargando...'}
                nombreIcono='account-outline'
              />

              <CampoInformativo
                etiqueta='Día de la semana'
                valor={diaSeleccionado?.nombre ?? 'Cargando...'}
                nombreIcono='weather-sunny'
              />

              <SelectorDesplegable
                etiqueta='Hora inicio'
                icono='clock-start'
                valor={horaInicio
                  ? formatearHora12(horaInicio)
                  : 'Elige la hora de inicio'
                }
                tieneValor={!!horaInicio}
                error={errores.horaInicio}
                alPresionar={() => {
                  setModalVisible(true);
                  setCampoHora('horaInicio');
                  limpiarErroresCampo(setError, setErrores, 'horaInicio');
                }}
              />

              <SelectorDesplegable
                etiqueta='Hora fin'
                icono='clock-end'
                valor={horaFin
                  ? formatearHora12(horaFin)
                  : 'Elige la hora de fin'
                }
                tieneValor={!!horaFin}
                error={errores.horaFin}
                alPresionar={() => {
                  setModalVisible(true);
                  setCampoHora('horaFin');
                  limpiarErroresCampo(setError, setErrores, 'horaFin');
                }}
              />

              {error && <MensajeError mensaje={error} />}

              <View style={registroStyles.contenedorBotones}>
                <Boton
                  texto={guardando ? 'Actualizando...' : 'Actualizar'}
                  onPress={guardarCambios}
                />
              </View>
            </ScrollView>
          </MaskedView>

          <ModalSelector
            visible={modalVisible}
            titulo={titulosHora[campoHora]}
            alCerrar={() => setModalVisible(false)}
            listaDatos={obtenerHoras(
              diaSeleccionado?.dia_semana
            )}
            formatear={formatearHora12}
            alSeleccionar={(hora) => {
              alSeleccionarHora(hora);
              setErrores((prev) => ({
                ...prev,
                [campoHora]: ''
              }));
              setError('');
            }}
          />

          <ModalExito
            visible={mostrarExito}
            mensaje={'Datos actualizados correctamente.'}
            onClose={() => router.back()} // Horarios recarga solo al volver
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
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
};

export default PantallaActualizarHorario;
