import { TouchableOpacity, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import Encabezado from '@/components/encabezado';
import PantallaCarga from '@/components/pantalla-carga';

import {
  IconUser,
  IconUserStar,
  IconCalendarFilled,
  IconCalendarUser,
  IconSparkles,
  IconCalendarWeek,
  IconUsersGroup,
  IconBuildingStore,
  IconChevronRight
} from '@tabler/icons-react-native';
import { inicioStyles } from '@/styles/inicio-styles';
import { useState, useRef, useCallback } from 'react';
import {
  formatearFechaLarga,
  obtenerFechaHoyISO
} from '@/utils/formulario-utilidades';
import { obtenerConteoUsuariosActivos } from '@/services/usuario-servicio';

const PantallaPanelAdmin = () => {
  const [cargando, setCargando] = useState(false);
  const [conteo, setConteo] = useState({
    total_activos: 0, especialistas_activos: 0, clientes_activos: 0
  });

  const yaCargo = useRef(false);

  const hoyLargo = formatearFechaLarga(obtenerFechaHoyISO(), true, true);

  const cargarConteo = async () => {
    if (!yaCargo.current) setCargando(true);

    const resultado = await obtenerConteoUsuariosActivos();
    if (resultado?.respuesta.ok) {
      setConteo(resultado.datos);
    }

    yaCargo.current = true;
    setCargando(false);
  };

  useFocusEffect(
    useCallback(() => {
      cargarConteo();
    }, [])
  );

  return (
    <SafeAreaView style={inicioStyles.areaSegura}>
      {cargando ? (
        <PantallaCarga />
      ) : (
        <>
          <View style={inicioStyles.encabezado}>
            <Encabezado titulo='Panel Admin' />
          </View>

          <View style={inicioStyles.contenido}>
            <View
              style={[
                inicioStyles.tarjetaEspecialidades,
                {
                  paddingVertical: 15,
                  paddingHorizontal: 10,
                  gap: 5
                }
              ]}
            >
              <IconCalendarFilled
                size={26}
                color="#D922AC"
              />

              <View
                style={[
                  inicioStyles.textoEspecialidades,
                  { paddingLeft: 8 }
                ]}
              >
                <Text style={inicioStyles.textoFecha}>{hoyLargo}</Text>
              </View>
            </View>

            <Text
              style={[
                inicioStyles.tituloSeccion,
                { fontSize: 16, lineHeight: 21, marginBottom: 12 }
              ]}
            >
              Gestiona tu negocio
            </Text>

            <View style={inicioStyles.contenedorTarjetas}>
              <View style={[inicioStyles.tarjetaAgendar, inicioStyles.tarjetaAdmin]}>
                <TouchableOpacity
                  style={{ padding: 11 }}
                  onPress={() => router.push({
                    pathname: '/usuarios',
                    params: {
                      rol: 'especialista'
                    }
                  })}
                >
                  <View style={inicioStyles.filaIconoBurbuja}>
                    <IconUserStar
                      size={30}
                      color="#E42BB8"
                      strokeWidth={1.9}
                    />

                      <View style={inicioStyles.burbuja}>
                        <Text
                          style={[
                            inicioStyles.textoFecha,
                            {color: '#FFFFFF'}
                          ]}
                        >
                          {conteo.especialistas_activos}
                        </Text>
                      </View>
                  </View>

                  <Text
                    style={[
                      inicioStyles.tituloTarjeta,
                      inicioStyles.tituloSecundario
                    ]}
                  >
                    Especialistas
                  </Text>
                </TouchableOpacity>
              </View>

              <View
                style={[
                  inicioStyles.tarjetaAgendar,
                  inicioStyles.tarjetaAdmin
                ]}
              >
                <TouchableOpacity
                  style={{ padding: 11}}
                  onPress={() => router.push({
                    pathname: '/usuarios',
                    params: {
                      rol: 'cliente'
                    }
                  })}
                >
                  <View style={inicioStyles.filaIconoBurbuja}>
                    <IconUsersGroup
                      size={30}
                      color="#E42BB8"
                      strokeWidth={1.9}
                    />

                    <View style={inicioStyles.burbuja}>
                      <Text
                        style={[
                          inicioStyles.textoFecha,
                          {color: '#FFFFFF'}
                        ]}
                      >
                        {conteo.clientes_activos}
                      </Text>
                    </View>
                  </View>

                  <Text
                    style={[
                      inicioStyles.tituloTarjeta,
                      inicioStyles.tituloSecundario
                    ]}
                  >
                    Clientes
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={[inicioStyles.tarjetaAgendar, inicioStyles.tarjetaAdmin]}>
                <TouchableOpacity
                  style={{ padding: 11 }}
                  onPress={() => router.push('/citas')}
                >
                  <IconCalendarWeek
                    size={30}
                    color="#E42BB8"
                    strokeWidth={1.9}
                  />

                  <Text
                    style={[
                      inicioStyles.tituloTarjeta,
                      inicioStyles.tituloSecundario
                    ]}
                  >
                    Citas
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={[inicioStyles.tarjetaAgendar, inicioStyles.tarjetaAdmin]}>
                <TouchableOpacity
                  style={{ padding: 11 }}
                  onPress={() => router.push('/servicios')}
                >
                  <IconSparkles
                    size={30}
                    color="#E42BB8"
                    strokeWidth={1.9}
                  />

                  <Text
                    style={[
                      inicioStyles.tituloTarjeta,
                      inicioStyles.tituloSecundario
                    ]}
                  >
                    Servicios
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={{flex: 1, marginTop: 12}}>
              <View
                style={[
                  inicioStyles.tarjeta,
                  { minHeight: 80, width: '100%' }
                ]}
              >
                <TouchableOpacity
                  style={{ flex: 1 }}
                  onPress={() => router.push('/info-local')}
                >
                  <View
                    style={[
                      inicioStyles.contenedorBienvenida,
                      {alignItems: 'center'}
                    ]}
                  >
                    <View style={{flexShrink: 1}}>
                      <IconBuildingStore
                        size={25}
                        color="#E42BB8"
                        strokeWidth={1.9}
                      />
                      <Text style={[inicioStyles.tituloTarjeta, {marginBottom: 0}]}>
                        Mi local
                      </Text>
                    </View>
                    <View style={{flex: 1, paddingLeft: 15}}>
                      <Text style={inicioStyles.datoTarjeta}>
                        Gestiona aquí la información de tu local
                      </Text>
                    </View>
                    <IconChevronRight
                      size={40}
                      color="#E42BB8"
                      strokeWidth={1.5}
                    />
                  </View>
                </TouchableOpacity>
              </View>
            </View>

            <View style={{ marginTop: 'auto' }}>
              <Text
                style={[
                  inicioStyles.tituloSeccion,
                  { fontSize: 16, lineHeight: 21, marginBottom: 12 }
                ]}
              >
                Más acciones
              </Text>

              <View style={inicioStyles.contenedorTarjetas}>
                <View
                  style={[
                    inicioStyles.tarjetaAgendar,
                    {
                      width: '49%',
                      marginBottom: 0
                    }
                  ]}
                >
                  <TouchableOpacity
                    style={{ padding: 11 }}
                    onPress={() => router.push('/horarios')}
                  >
                    <IconCalendarUser
                      size={30}
                      color="#D922AC"
                      strokeWidth={1.8}
                    />

                    <Text
                      style={[
                        inicioStyles.tituloTarjeta,
                        inicioStyles.tituloSecundario
                      ]}
                    >
                      Horarios
                    </Text>
                  </TouchableOpacity>
                </View>

                <View
                  style={[
                    inicioStyles.tarjetaAgendar,
                    {
                      width: '49%',
                      marginBottom: 0
                    }
                  ]}
                >
                  <TouchableOpacity
                    style={{ padding: 11 }}
                    onPress={() => router.push('/perfil')}
                  >
                    <IconUser
                      size={30}
                      color="#E42BB8"
                      strokeWidth={1.9}
                    />

                    <Text
                      style={[
                        inicioStyles.tituloTarjeta,
                        inicioStyles.tituloSecundario
                      ]}
                    >
                      Perfil
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
        </>
      )}
    </SafeAreaView>
  );
};

export default PantallaPanelAdmin;
