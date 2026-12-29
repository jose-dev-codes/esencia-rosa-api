import {
  Modal,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

import { MaterialCommunityIcons } from '@expo/vector-icons';

import Boton from './boton';

import type { Servicio } from '@/types/servicios';

import { modalBaseStyles } from '@/styles/modal-base-styles';
import { modalEspecialidadesStyles } from '@/styles/modal-especialidades-styles';

type ModalEspecialidadesProps = {
  visible: boolean;
  alCerrar: () => void;
  servicios: Servicio[];
  seleccionadas: number[];
  alAlternar: (idServicio: number) => void;
  textoBoton?: string
};

const ModalEspecialidades = ({
  visible,
  alCerrar,
  servicios,
  seleccionadas,
  alAlternar,
  textoBoton = 'Listo'
}: ModalEspecialidadesProps) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType='fade'
      onRequestClose={alCerrar}
    >
      <View style={modalBaseStyles.fondoModal}>
        <View style={modalBaseStyles.modalContenido}>
          <Text style={modalBaseStyles.tituloModal}>
            Selecciona las especialidades
          </Text>

          <ScrollView style={modalBaseStyles.listaOpciones}>
            {servicios.length === 0 && (
              <View style={modalEspecialidadesStyles.especialidadesCompletas}>
                <MaterialCommunityIcons
                  name='hand-heart'
                  size={48}
                  color='#D922AC'
                />
                <Text style={[
                  modalBaseStyles.textoOpcion,
                  { flex: 1 }
                ]}
                >
                  Ya tiene todas las especialidades.
                </Text>
              </View>
            )}

            {servicios.map((servicio) => {
              const seleccionada = seleccionadas.includes(servicio.id_servicio);

              return (
                <TouchableOpacity
                  key={servicio.id_servicio}
                  style={[
                    modalBaseStyles.opcion,
                    seleccionada
                      ? modalEspecialidadesStyles.opcionSeleccionada
                      : null
                  ]}
                  onPress={() => alAlternar(servicio.id_servicio)}
                >
                  <View style={modalEspecialidadesStyles.filaEspecialidad}>
                    <MaterialCommunityIcons
                      name={seleccionada
                        ? 'checkbox-marked'
                        : 'checkbox-blank-outline'
                      }
                      size={24}
                      color='#D922AC'
                    />

                    <Text style={modalBaseStyles.textoOpcion}>
                      {servicio.nombre}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <View style={{ marginTop: 20 }}>
            <Boton
              texto={textoBoton}
              onPress={alCerrar}
              borderRadius={8}
              sinSombra
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default ModalEspecialidades;
