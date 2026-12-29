import { Modal, View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { IconPencil } from '@tabler/icons-react-native';

import Boton from '@/components/boton';
import BotonTarjeta from '@/components/boton-tarjeta';

import { capitalizarPrimeraLetra } from '@/utils/formulario-utilidades';

import type { Cita } from '@/screens/pantalla-citas';
import type { Servicio } from '@/screens/pantalla-servicios';
import type { Usuario } from '@/types/usuarios';

import { modalBaseStyles } from '@/styles/modal-base-styles';
import { serviciosStyles } from '@/styles/servicios-styles';
import { citasStyles } from '@/styles/citas-styles';

type ModalAdminProps = {
  visible: boolean;
  nombre: string;
  tituloModal: string,
  iconoPresentacion: React.JSX.Element;
  etiquetaDatoLargo: string;
  contenidoDatoLargo: string;
  tamañoTextoCorto?: number;
  etiquetaPrimerDatoCorto: string;
  primerDatoCorto: string;
  iconoPrimerDatoCorto: React.JSX.Element;
  etiquetaSegundoDatoCorto: string;
  segundoDatoCorto: string;
  iconoSegundoDatoCorto: React.JSX.Element;
  etiquetaTercerDatoCorto?: string,
  tercerDatoCorto?: string,
  condicionBotonesModal: boolean,
  esAdmin: boolean;
  alCerrar: () => void;
  alPresionarCerrar: () => void;
  alPresionarAgendar: () => void;
  alPresionarEditar?: () => void;
  alPresionarEspecialidades?: () => void;
  alPresionarHabilitar: () => void;
  alPresionarEliminar: () => void;
  elementoSeleccionado: Cita | Servicio | Usuario | null;
};

const ModalAdmin = ({
  visible,
  nombre,
  tituloModal,
  iconoPresentacion,
  etiquetaDatoLargo,
  contenidoDatoLargo,
  etiquetaPrimerDatoCorto,
  primerDatoCorto,
  iconoPrimerDatoCorto,
  etiquetaSegundoDatoCorto,
  segundoDatoCorto,
  iconoSegundoDatoCorto,
  etiquetaTercerDatoCorto,
  tercerDatoCorto,
  condicionBotonesModal,
  esAdmin,
  alCerrar,
  alPresionarCerrar,
  alPresionarAgendar,
  alPresionarEditar,
  alPresionarEspecialidades,
  alPresionarHabilitar,
  alPresionarEliminar,
  elementoSeleccionado,
  tamañoTextoCorto = 16
}: ModalAdminProps) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType='fade'
      onRequestClose={alCerrar}
    >
      <View style={modalBaseStyles.fondoModal}>
        <View style={[modalBaseStyles.modalContenido, {maxHeight: '85%'}]}>

          <Text style={[modalBaseStyles.tituloModal,
            elementoSeleccionado?.estado === 'inactivo'
              ? serviciosStyles.textoInactivo
              : null
            ]}
          >
            {capitalizarPrimeraLetra(tituloModal)}
          </Text>

          <View style={serviciosStyles.nombreConIcono}>
            <View
              style={[
                serviciosStyles.iconoServicio,
                elementoSeleccionado?.estado === 'inactivo'
                  ? { backgroundColor: '#A8A8A8' }
                  : null,
              ]}
            >
              {iconoPresentacion}
            </View>

            <View style={serviciosStyles.contenedorTexto}>
              <Text
                style={[
                  serviciosStyles.subtituloModal,
                  elementoSeleccionado?.estado === 'inactivo'
                    ? serviciosStyles.textoInactivo
                    : null,
                  {fontSize: 17}
                ]}>
                {nombre}
              </Text>
            </View>
          </View>

          <ScrollView>
            <View style={[
              serviciosStyles.contenedorDescripcionModal,
              elementoSeleccionado?.estado === 'inactivo'
                ? serviciosStyles.servicioInactivo
                : null
            ]}
            >
              <Text style={[
                serviciosStyles.etiquetaServicio,
                elementoSeleccionado?.estado === 'inactivo'
                  ? serviciosStyles.textoInactivo
                  : null
                ]}
              >
                {etiquetaDatoLargo}
              </Text>
              <Text
                style={[
                  serviciosStyles.descripcionModal,
                  elementoSeleccionado?.estado === 'inactivo'
                    ? serviciosStyles.textoInactivo
                    : null
                ]}
              >
                {contenidoDatoLargo}
              </Text>
            </View>

            <View
              style={[
                serviciosStyles.contenidoModal,
                elementoSeleccionado?.estado === 'inactivo'
                  ? serviciosStyles.servicioInactivo
                  : null
              ]}
            >
              <View style={serviciosStyles.seccionModal}>
                <Text
                  style={[
                    serviciosStyles.etiquetaServicio,
                    elementoSeleccionado?.estado === 'inactivo'
                      ? serviciosStyles.textoInactivo
                      : null
                  ]}
                >
                  {etiquetaPrimerDatoCorto}
                </Text>

                <View style={serviciosStyles.filaDatos}>
                  <Text
                    style={[
                      serviciosStyles.datoServicio,
                      { fontSize: tamañoTextoCorto},
                      elementoSeleccionado?.estado === 'inactivo'
                        ? serviciosStyles.textoInactivo
                        : null
                    ]}
                  >
                    {primerDatoCorto}
                  </Text>
                  {iconoPrimerDatoCorto}
                </View>
              </View>

              <View style={serviciosStyles.seccionModal}>
                <Text
                  style={[
                    serviciosStyles.etiquetaServicio,
                    elementoSeleccionado?.estado === 'inactivo'
                      ? serviciosStyles.textoInactivo
                      : null
                  ]}
                >
                  {etiquetaSegundoDatoCorto}
                </Text>

                <View style={serviciosStyles.filaDatos}>
                  <Text
                    style={[
                      serviciosStyles.datoServicio,
                      { fontSize: tamañoTextoCorto},
                      elementoSeleccionado?.estado === 'inactivo'
                        ? serviciosStyles.textoInactivo
                        : null
                    ]}
                  >
                    {segundoDatoCorto}
                  </Text>
                  {iconoSegundoDatoCorto}
                </View>
              </View>
            </View>

            {etiquetaTercerDatoCorto && tercerDatoCorto && (
              <View
                style={[
                  serviciosStyles.contenedorDescripcionModal,
                  elementoSeleccionado?.estado === 'inactivo'
                    ? serviciosStyles.servicioInactivo
                    : null,
                  { marginTop: 0, gap: 2, position: 'relative' }
                ]}
              >
                <Text
                  style={[
                    serviciosStyles.etiquetaServicio,
                    elementoSeleccionado?.estado === 'inactivo'
                      ? serviciosStyles.textoInactivo
                      : null
                  ]}
                >
                  {etiquetaTercerDatoCorto}
                </Text>
                <Text
                  style={[
                    serviciosStyles.descripcionModal,
                    { fontSize: tamañoTextoCorto, marginTop: 3 },
                    elementoSeleccionado?.estado === 'inactivo'
                      ? serviciosStyles.textoInactivo
                      : null
                  ]}
                >
                  {tercerDatoCorto}
                </Text>

                {alPresionarEspecialidades && (
                  <TouchableOpacity
                    style={modalBaseStyles.botonFlotante}
                    onPress={() => alPresionarEspecialidades?.()}
                  >
                    <IconPencil
                      size={30}
                      color='#E42BB8'
                      strokeWidth={1.5}
                    />
                  </TouchableOpacity>
                )}
              </View>
            )}
          </ScrollView>

          {condicionBotonesModal && (
            <View style={[citasStyles.botonesModal, { marginTop: 10 }]}>
              <Boton
                texto='Cerrar'
                borderRadius={12}
                sinSombra
                flex={1}
                variante='secundario'
                onPress={alPresionarCerrar}
              />

              <Boton
                texto='Agendar'
                borderRadius={12}
                sinSombra
                flex={1}
                onPress={alPresionarAgendar}
              />
            </View>
          )}

          {esAdmin && (
            <View style={serviciosStyles.botonesModal}>
              <Text style={serviciosStyles.textoAdministrar}>
                Administrar
              </Text>

              <View style={citasStyles.botonesModal}>
                {alPresionarEditar && (
                  <BotonTarjeta
                    texto='Editar'
                    onPress={() => alPresionarEditar?.()}
                    flex={1}
                  />
                )}

                <BotonTarjeta
                  texto={elementoSeleccionado?.estado === 'activo'
                    ? 'Inhabilitar'
                    : 'Habilitar'
                  }
                  onPress={alPresionarHabilitar}
                  flex={1}
                />
              </View>

              <BotonTarjeta
                texto='Eliminar'
                variante='peligro'
                onPress={alPresionarEliminar}
              />
            </View>
          )}

          {esAdmin && (
            <Boton
              texto='Cerrar'
              borderRadius={12}
              sinSombra
              variante='secundario'
              onPress={alPresionarCerrar}
            />
          )}
        </View>
      </View>
    </Modal>
  );
};

export default ModalAdmin;
