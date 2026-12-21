import { Animated, Text, View } from 'react-native';
import { useFocusEffect ,router } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState, useRef, useEffect, useCallback, Fragment } from 'react';

import {
  IconBuildingStore,
  IconPhone,
  IconMapPin,
  IconPlus
} from '@tabler/icons-react-native';

import { formatearHora12 } from '@/utils/formulario-utilidades';
import { obtenerInfoLocal } from '@/services/horarios-servicio';
import { obtenerRol } from '@/services/sesion-servicio';

import Encabezado from '@/components/encabezado';
import PantallaCarga from '@/components/pantalla-carga';
import Boton from '@/components/boton';
import EstadoVacio from '@/components/estado-vacio';
import BotonFlotante from '@/components/boton-flotante';

import { infoLoacalStyles } from '@/styles/info-local-styles';
import { horariosStyles } from '@/styles/horarios-styles';
import { inicioStyles } from '@/styles/inicio-styles';

import type { InfoLocal } from '@/types/horarios';

const PantallaInfoLocal = () => {
  const [cargando, setCargando] = useState(false);
  const [rol, setRol] = useState('');
  const [infoLocal, setInfoLocal] = useState<InfoLocal | null>(null);

  const yaCargo = useRef(false);
  const opacidad = useRef(new Animated.Value(1)).current;
  const insets = useSafeAreaInsets();

  const cargarInfoLocal = async () => {
    // Solo la primera vez muestra carga, al volver no parpadea
    if (!yaCargo.current) setCargando(true);

    const resultado = await obtenerInfoLocal();
    if (resultado?.datos) {
      setInfoLocal(resultado.datos);
    }

    yaCargo.current = true;
    setCargando(false);
  };

  const irAGestionarInfoLocal = () => {
    if (rol !== 'admin') return;
    router.push('/gestionar-info-local');
  };

  const horariosAtencion = [
    {
      dias: 'Lunes a viernes',
      apertura: infoLocal?.hora_apertura_semana ?? '',
      cierre: infoLocal?.hora_cierre_semana ?? ''
    },
    {
      dias: 'Sábados y domingos',
      apertura: infoLocal?.hora_apertura_finde ?? '',
      cierre: infoLocal?.hora_cierre_finde ?? ''
    }
  ];

  const tarjetasInfo = [
    {
      icono: IconPhone,
      titulo: 'Teléfono',
      dato: infoLocal?.telefono ?? ''
    },
    {
      icono: IconMapPin,
      titulo: 'Dirección',
      dato: infoLocal?.direccion ?? ''
    },
  ];

  useEffect(() => {
    const verificarRol = async () => {
      const rolActual = await obtenerRol();
      setRol(rolActual);
    };
    verificarRol();
  }, []);

  // Al volver de gestionar se recarga para mostrar el dato actualizado
  useFocusEffect(
    useCallback(() => {
      cargarInfoLocal();
    }, [])
  );

  return (
    <SafeAreaView style={inicioStyles.areaSegura}>
      {cargando ? (
        <PantallaCarga />
      ) : (
        <>
          <View style={inicioStyles.encabezado}>
            <Encabezado
              titulo='Info del local'
              mostrarAtras
            />
          </View>

          {infoLocal ? (
            <View style={inicioStyles.contenido}>
              <Text
                style={[
                  inicioStyles.tituloSeccion,
                  { fontSize: 16, lineHeight: 21, marginBottom: 12 }
                ]}
              >
                Horario de atención
              </Text>

              <View style={infoLoacalStyles.infoLocal}>
                {horariosAtencion.map((horario) => (
                  <Fragment key={horario.dias}>
                    <Text style={infoLoacalStyles.textoDias}>
                      {horario.dias}
                    </Text>

                    <View style={horariosStyles.tabla}>
                      <View style={horariosStyles.filaTabla}>
                        <Text style={horariosStyles.celdaEncabezado}>Abre</Text>
                        <Text style={horariosStyles.celdaEncabezado}>Cierra</Text>
                      </View>
                      <View
                        style={[
                          horariosStyles.filaTabla,
                          { borderBottomWidth: 0 }
                        ]}
                      >
                        <Text style={horariosStyles.celda}>
                          {formatearHora12(horario.apertura)}
                        </Text>
                        <Text style={horariosStyles.celda}>
                          {formatearHora12(horario.cierre)}
                        </Text>
                      </View>
                    </View>
                  </Fragment>
                ))}
              </View>

              <Text
                style={[
                  inicioStyles.tituloSeccion,
                  { fontSize: 16, lineHeight: 21, marginBottom: 12 }
                ]}
              >
                Más información
              </Text>
              <View style={inicioStyles.contenedorTarjetas}>
                {tarjetasInfo.map((tarjeta) => {
                  const Icono = tarjeta.icono;

                  return (
                    <View
                      key={tarjeta.titulo}
                      style={[inicioStyles.tarjeta, { minHeight: 90 }]}
                    >
                      <Icono
                        size={30}
                        color="#E42BB8"
                        strokeWidth={1.8}
                      />
                      <Text style={inicioStyles.tituloTarjeta}>
                        {tarjeta.titulo}
                      </Text>
                      <Text style={inicioStyles.datoTarjeta}>
                        {tarjeta.dato}
                      </Text>
                    </View>
                  );
                })}
              </View>

              {rol === 'admin' && (
                <View style={{marginTop: 20}}>
                  <Boton
                    texto='Editar info local'
                    onPress={irAGestionarInfoLocal}
                  />
                </View>
              )}
            </View>
            ) : (
              <EstadoVacio
                opacidad={opacidad}
                icono={
                  <IconBuildingStore
                    size={100}
                    color='#D922AC'
                    strokeWidth={1.5}
                  />
                }
                texto='¡Aún no hay información del local!'
                gap={8}
              />
          )}
        </>
      )}

      {!cargando && !infoLocal && rol === 'admin' && (
        <BotonFlotante
          texto='Info local'
          onPress={irAGestionarInfoLocal}
          icono={IconPlus}
          iconSize={32}
          strokeWidth={2.2}
          bottom={insets.bottom + 50}
        />
      )}
    </SafeAreaView>
  );
};

export default PantallaInfoLocal;
