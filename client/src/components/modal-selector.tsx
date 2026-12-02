import {
  Modal,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

import { modalEspecialistasStyles } from '@/styles/modal-especialistas-styles';
import { modalBaseStyles } from '@/styles/modal-base-styles';

import Boton from './boton';
import { ReactNode } from 'react';

type Props = {
  visible: boolean,
  titulo: string,
  listaDatos: string[],
  alCerrar: () => void,
  alSeleccionar: (dato: string) => void
  formatear?: (dato: string) => string
  icono?: ReactNode
};

const ModalSelector = ({
  visible,
  titulo,
  listaDatos,
  alCerrar,
  alSeleccionar,
  formatear,
  icono
}: Props) => {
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
            {titulo}
          </Text>

          <ScrollView style={modalBaseStyles.listaOpciones}>
            {listaDatos.map((dato) => (
              <TouchableOpacity
                key={dato}
                onPress={() => {
                  alSeleccionar(dato);
                  alCerrar();
                }}
                style={modalBaseStyles.opcion}
              >
                <View style={modalEspecialistasStyles.filaEspecialista}>
                  {icono && (
                    <View style={modalEspecialistasStyles.circuloEspecialista}>
                      {icono}
                    </View>
                  )}

                  <Text style={modalBaseStyles.textoOpcion}>
                    {formatear ? formatear(dato) : dato}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={{ marginTop: 20 }}>
            <Boton
              texto='Cerrar'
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

export default ModalSelector;
