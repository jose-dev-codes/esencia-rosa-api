import { BackHandler, View, TouchableOpacity, Text } from 'react-native';
import { useFocusEffect, router } from 'expo-router';
import { useCallback, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import {
  IconCalendarTime,
  IconCalendarPlus,
  IconCalendarUser,
  IconBuildingStore,
  IconChevronRight
} from '@tabler/icons-react-native';

import { obtenerPerfil } from '@/services/usuario-servicio';
import { obtenerProximaCita } from '@/services/cita-servicio';
import {
  formatearFechaLarga,
  formatearHora12,
  extraerPrimerNombre
} from '@/utils/formulario-utilidades';

import Encabezado from '@/components/encabezado';
import BarraNavegacion from '@/components/barra-navegacion';
import PantallaCarga from '@/components/pantalla-carga';

import type { Usuario } from '@/types/usuarios';

import { inicioStyles } from '@/styles/inicio-styles';

const PantallaInicio = () => {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [proximaCita, setProximaCita] = useState<any>(null);
  const [cargando, setCargando] = useState(true);
  const [rol, setRol] = useState('');

  const nombreUsuario =
    `${usuario?.nombres ?? ''} ${usuario?.apellidos ?? ''}`;

  useFocusEffect(
    useCallback(() => {
      const cargarTodo = async () => {
        setCargando(true);

        const [resultadoPerfil, resultadoCita] = await Promise.all([
          obtenerPerfil(),
          obtenerProximaCita()
        ]);

        if (resultadoPerfil) {
          setUsuario(resultadoPerfil.datos);
          setRol(resultadoPerfil?.datos.rol)
        }

        if (resultadoCita) setProximaCita(resultadoCita.datos);

        setCargando(false);
      };

      cargarTodo();

      const onBackPress = () => true;
      const subscription = BackHandler.addEventListener(
        'hardwareBackPress', onBackPress
      );
      return () => subscription.remove();
    }, [])
  );

  return (
    <SafeAreaView style={inicioStyles.areaSegura}>
      {cargando ? (
        <PantallaCarga />
      ) : (
        <>
          <View style={inicioStyles.encabezado}>
            <Encabezado titulo='Inicio' />
          </View>

          <View style={inicioStyles.contenido}>
            <View style={inicioStyles.contenedorBienvenida}>
              <Text style={[inicioStyles.tituloBienvenida, { color: '#9F167C' }]}>
                Hola
              </Text>
              <Text style={[inicioStyles.tituloBienvenida, { color: '#E42BB8' }]}>
                {extraerPrimerNombre(usuario?.nombres ?? '') || '...'}!
              </Text>

              <Text
                style={[inicioStyles.tituloBienvenida,
                { color: '#9F167C', fontSize: 17}]}
              >
                {'>'} {usuario?.rol ?? ''}
              </Text>
            </View>

            <View style={inicioStyles.tarjetaEspecialidades}>
              <MaterialCommunityIcons
                name='hand-heart'
                size={40}
                color='#E42BB8'
              />
              <View style={inicioStyles.textoEspecialidades}>
                <Text style={inicioStyles.tituloEspecialidades}>
                  Especialidades
                </Text>
                <Text style={inicioStyles.datoTarjeta}>
                  Cejas · Uñas · Cuidado facial
                </Text>
              </View>
            </View>

            <Text style={inicioStyles.tituloSeccion}>Lo que necesitas</Text>

            <View style={inicioStyles.contenedorTarjetas}>
              {rol === 'especialista' ? (
                <View style={[inicioStyles.tarjetaAgendar, {minHeight: 145.5}]}>
                  <LinearGradient
                    colors={['#FFFFFF', 'rgba(228, 43, 184, 0.20)']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 0, y: 1.6 }}
                    style={inicioStyles.degradadoAgendar}
                  >
                    <TouchableOpacity
                      style={{ flex: 1 }}
                      onPress={() => router.push({
                        pathname: '/especialidades',
                        params: {
                          id_usuario: usuario?.id_usuario,
                          nombre: nombreUsuario
                        }
                      })}
                    >
                      <MaterialCommunityIcons
                        name='hand-heart'
                        size={32}
                        color='#E42BB8'
                      />

                      <Text style={inicioStyles.tituloTarjeta}>
                        Especialidades
                      </Text>
                      <Text style={inicioStyles.datoTarjeta}>
                        Revisa aquí tus especialidades
                      </Text>
                    </TouchableOpacity>
                  </LinearGradient>
                </View>
              ) : (
                <View style={inicioStyles.tarjeta}>
                  <IconCalendarTime
                    size={30}
                    color='#E42BB8'
                    strokeWidth={1.8}
                  />

                  <Text style={inicioStyles.tituloTarjeta}>Próxima cita</Text>

                  {proximaCita ? (
                    <>
                      <Text style={inicioStyles.datoTarjeta}>
                        • {proximaCita.servicio}
                      </Text>
                      <Text style={inicioStyles.datoTarjeta}>
                        • {formatearFechaLarga(proximaCita.fecha)}
                      </Text>
                      <Text style={inicioStyles.datoTarjeta}>
                        • {formatearHora12(proximaCita.hora)}
                      </Text>
                    </>
                  ) : (
                    <Text style={inicioStyles.datoTarjeta}>
                      No tienes citas próximas
                    </Text>
                  )}
                </View>
              )}

              <View style={inicioStyles.tarjetaAgendar}>
                <LinearGradient
                  colors={['#FFFFFF', 'rgba(228, 43, 184, 0.20)']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0, y: 1.6 }}
                  style={inicioStyles.degradadoAgendar}
                >
                  <TouchableOpacity
                      style={{ flex: 1 }}
                      onPress={() => {
                        router.push(rol === 'especialista'
                          ? '/horarios'
                          : '/crear-cita')
                      }}
                  >
                    {rol === 'especialista'
                      ? <IconCalendarUser
                          size={30}
                          color="#E42BB8"
                          strokeWidth={1.8}
                        />
                      : <IconCalendarPlus
                          size={30}
                          color="#E42BB8"
                          strokeWidth={1.8}
                        />
                    }

                    <Text style={inicioStyles.tituloTarjeta}>
                      {rol === 'especialista'
                        ? 'Mis horarios'
                        : 'Agendar cita'
                      }
                    </Text>
                    <Text style={inicioStyles.datoTarjeta}>
                      {rol === 'especialista'
                        ? 'Revisa tus horarios semanales'
                        : 'Reserva tu próxima cita'
                      }
                    </Text>
                  </TouchableOpacity>
                </LinearGradient>
              </View>
            </View>

            <View style={{flex: 1, marginTop: 6}}>
              <Text
                style={inicioStyles.tituloSeccion}
              >
                Más información
              </Text>

              <View
                style={[
                  inicioStyles.tarjeta,
                  { minHeight: 80, width: '100%'}
                ]}
              >
                <TouchableOpacity
                  style={{ flex: 1 }}
                  onPress={() => router.push('/info-local')}
                >
                  <View
                    style={[
                      inicioStyles.contenedorBienvenida,
                      { alignItems: 'center'}
                    ]}
                  >
                    <View style={{flexShrink: 1}}>
                      <IconBuildingStore
                        size={25}
                        color="#E42BB8"
                        strokeWidth={1.9}
                      />
                      <Text style={[inicioStyles.tituloTarjeta, {marginBottom: 0}]}>
                          Info local
                      </Text>
                    </View>
                    <View style={{flex: 1, paddingLeft: 15}}>
                      <Text style={inicioStyles.datoTarjeta}>
                        Revisa aquí la información del local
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
          </View>

          <View style={inicioStyles.navegacion}>
            <BarraNavegacion />
          </View>
        </>
      )}
    </SafeAreaView>
  );
};

export default PantallaInicio;
