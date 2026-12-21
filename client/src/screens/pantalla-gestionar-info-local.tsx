import {
  KeyboardAvoidingView,
  ScrollView,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useEffect, useRef } from 'react';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import MaskedView from '@react-native-masked-view/masked-view';

import {
  actualizarCampo,
  limpiarError,
  limpiarCampos,
  limpiarErroresCampo,
  formatearHora,
  formatearHora12,
  generarHoras
} from '@/utils/formulario-utilidades';
import {
  crearOActualizarInfoLocal,
  obtenerInfoLocal
} from '@/services/horarios-servicio';
import { validarInfoLocal } from '@/validators/info-local-validador';
import { obtenerRol } from '@/services/sesion-servicio';

import Encabezado from '@/components/encabezado';
import Boton from '@/components/boton';
import CampoFormulario from '@/components/campo-formulario';
import ModalExito from '@/components/modal-exito';
import MensajeError from '@/components/mensaje-error';
import PantallaCarga from '@/components/pantalla-carga';
import SelectorDesplegable from '@/components/selector-desplegable';
import ModalSelector from '@/components/modal-selector';

import type { ErroresInfoLocal } from '@/types/horarios';

import { registroStyles } from '@/styles/registro-styles';

type CampoHora =
  | 'horaAperturaSemana'
  | 'horaCierreSemana'
  | 'horaAperturaFinde'
  | 'horaCierreFinde';

const PantallaGestionarInfoLocal = () => {
  const [rol, setRol] = useState('');
  const [hayInfo, setHayInfo] = useState<boolean>(false);
  const [direccionLocal, setDireccionLocal] = useState('');
  const [telefonoLocal, setTelefonoLocal] = useState('');
  const [horaAperturaSemana, setHoraAperturaSemana] = useState('');
  const [horaCierreSemana, setHoraCierreSemana] = useState('');
  const [horaAperturaFinde, setHoraAperturaFinde] = useState('');
  const [horaCierreFinde, setHoraCierreFinde] = useState('');
  const [campoHora, setCampoHora] = useState<CampoHora>('horaAperturaSemana');
  const [modalVisible, setModalVisible] = useState(false);

  const [error, setError] = useState('');
  const [errores, setErrores] = useState<ErroresInfoLocal>({});
  const [mostrarExito, setMostrarExito] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  // Evita que el redireccionamiento se ejecute 2 veces en dev
  const yaRedirigio = useRef(false);

  const titulosHora = {
    horaAperturaSemana: 'Hora de apertura de la semana',
    horaCierreSemana: 'Hora de cierre de la semana',
    horaAperturaFinde: 'Hora de apertura del fin de semana',
    horaCierreFinde: 'Hora de cierre del fin de semana'
  };

  const camposHora: {
    campo: CampoHora;
    etiqueta: string;
    icono: 'clock-start' | 'clock-end';
    valor: string;
    error: string | undefined;
    placeholder: string
  }[] = [
    {
      campo: 'horaAperturaSemana',
      etiqueta: 'Hora de apertura semana',
      icono: 'clock-start',
      valor: horaAperturaSemana,
      error: errores.horaAperturaSemana,
      placeholder: 'Elige la hora de apertura'
    },
    {
      campo: 'horaCierreSemana',
      etiqueta: 'Hora de cierre semana',
      icono: 'clock-end',
      valor: horaCierreSemana,
      error: errores.horaCierreSemana,
      placeholder: 'Elige la hora de cierre'
    },
    {
      campo: 'horaAperturaFinde',
      etiqueta: 'Hora de apertura finde',
      icono: 'clock-start',
      valor: horaAperturaFinde,
      error: errores.horaAperturaFinde,
      placeholder: 'Elige la hora de apertura'
    },
    {
      campo: 'horaCierreFinde',
      etiqueta: 'Hora de cierre finde',
      icono: 'clock-end',
      valor: horaCierreFinde,
      error: errores.horaCierreFinde,
      placeholder: 'Elige la hora de cierre'
    },
  ];

  const alSeleccionarHora = (hora: string) => {
    const settersHora = {
      horaAperturaSemana: setHoraAperturaSemana,
      horaCierreSemana: setHoraCierreSemana,
      horaAperturaFinde: setHoraAperturaFinde,
      horaCierreFinde: setHoraCierreFinde
    };

    settersHora[campoHora](hora);
    setModalVisible(false);
  };

  const abrirSelectorHora = (campo: CampoHora) => {
    setModalVisible(true);
    setCampoHora(campo);
    // Al volver a elegir se borra el error de ese campo
    limpiarErroresCampo(setError, setErrores, campo);
  };

  const guardarCambios = async () => {
    if (rol !== 'admin') return;
    // Evita que se guarde 2 veces si se toca el botón seguido
    if (guardando) return;
    setGuardando(true);

    limpiarError(setError);
    setErrores({});

    const datosLimpios = limpiarCampos({
      direccionLocal,
      telefonoLocal,
      horaAperturaSemana,
      horaCierreSemana,
      horaAperturaFinde,
      horaCierreFinde
    });

    const erroresValidacion = validarInfoLocal(
      datosLimpios.direccionLocal,
      datosLimpios.telefonoLocal,
      datosLimpios.horaAperturaSemana,
      datosLimpios.horaCierreSemana,
      datosLimpios.horaAperturaFinde,
      datosLimpios.horaCierreFinde
    );

    if (Object.keys(erroresValidacion).length > 0) {
      setErrores(erroresValidacion);
      setGuardando(false);
      return;
    }

    try {
      const resultado = await crearOActualizarInfoLocal(
        datosLimpios.direccionLocal,
        datosLimpios.telefonoLocal,
        datosLimpios.horaAperturaSemana,
        datosLimpios.horaCierreSemana,
        datosLimpios.horaAperturaFinde,
        datosLimpios.horaCierreFinde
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
    const cargarInfoLocal = async () => {
      const rolActual = await obtenerRol();
      setRol(rolActual);

      // Sin pila detrás, back() deja en blanco,
      // por eso se borra todo y se va a inicio
      if (rolActual !== 'admin' && !yaRedirigio.current) {
        yaRedirigio.current = true;
        router.dismissAll();
        router.replace('/inicio');
        return;
      }

      const resultado = await obtenerInfoLocal();

      // Sin datos y sin error, todavía no hay info y se crea
      if (resultado?.datos && resultado.respuesta.ok) {
        setHayInfo(true);
        const infoLocal = resultado.datos;

        setDireccionLocal(infoLocal.direccion);
        setTelefonoLocal(infoLocal.telefono);
        setHoraAperturaSemana(formatearHora(infoLocal.hora_apertura_semana));
        setHoraCierreSemana(formatearHora(infoLocal.hora_cierre_semana));
        setHoraAperturaFinde(formatearHora(infoLocal.hora_apertura_finde));
        setHoraCierreFinde(formatearHora(infoLocal.hora_cierre_finde));
      } else if (resultado && !resultado.respuesta.ok) {
        // Error del back, no es que falte la info
        setError(resultado.datos.error);
      }

      setCargando(false);
    };

    cargarInfoLocal();
  }, []);

  const textoBoton = guardando
    ? hayInfo
      ? 'Actualizando...'
      : 'Guardando...'
    : hayInfo
      ? 'Actualizar'
      : 'Guardar';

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
              titulo={hayInfo
                ? 'Actualizar info local'
                : 'Añadir info local'
              }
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
              <CampoFormulario
                label='Dirección'
                placeholder='Ej: calle 123 carrera 20 # 30'
                value={direccionLocal}
                icono='map-marker-outline'
                error={errores.direccionLocal}
                onChangeText={(texto) =>
                  actualizarCampo(texto, setDireccionLocal, () =>
                    limpiarErroresCampo(setError, setErrores, 'direccionLocal')
                  )
                }
              />

              <CampoFormulario
                label='Teléfono'
                placeholder='Ej: 3001123456'
                value={telefonoLocal}
                icono='phone-outline'
                error={errores.telefonoLocal}
                onChangeText={(texto) =>
                  actualizarCampo(texto, setTelefonoLocal, () =>
                    limpiarErroresCampo(setError, setErrores, 'telefonoLocal')
                  )
                }
              />

              {camposHora.map((campoHoraItem) => (
                <SelectorDesplegable
                  key={campoHoraItem.campo}
                  etiqueta={campoHoraItem.etiqueta}
                  icono={campoHoraItem.icono}
                  valor={campoHoraItem.valor
                    ? formatearHora12(campoHoraItem.valor)
                    : campoHoraItem.placeholder
                  }
                  tieneValor={!!campoHoraItem.valor}
                  error={campoHoraItem.error}
                  alPresionar={() => abrirSelectorHora(campoHoraItem.campo)}
                />
              ))}

              {error && <MensajeError mensaje={error} />}

              <View style={registroStyles.contenedorBotones}>
                <Boton
                  texto={textoBoton}
                  onPress={guardarCambios}
                />
              </View>
            </ScrollView>
          </MaskedView>

          <ModalSelector
            visible={modalVisible}
            titulo={titulosHora[campoHora]}
            alCerrar={() => setModalVisible(false)}
            listaDatos={generarHoras()}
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
            mensaje={hayInfo
              ? 'Datos actualizados correctamente.'
              : 'Datos guardados correctamente.'
            }
            onClose={() => router.back()}
          />
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
};

export default PantallaGestionarInfoLocal;
