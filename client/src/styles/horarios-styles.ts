import { StyleSheet } from "react-native";

export const horariosStyles = StyleSheet.create({
  selector: {
    marginTop: 20,
    marginHorizontal: 20
  },
  tarjeta: {
    width: '100%',
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    boxShadow: '0px 1px 3px 1px rgba(0, 0, 0, 0.04)',
  },
  dia: {
    fontSize: 16,
    fontFamily: 'Poppins_600SemiBold',
    color: '#D922AC',
    lineHeight: 21,
    marginBottom: 12,
  },
  tabla: {
    borderWidth: 1,
    borderColor: 'rgba(217, 34, 172, 0.30)',
    borderRadius: 8,
    overflow: "hidden",
    marginBottom: 15,
  },
  filaTabla: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(217, 34, 172, 0.40)',
  },
  celdaEncabezado: {
    flex: 1,
    backgroundColor: 'rgba(217, 34, 172, 0.10)',
    padding: 6,
    fontSize: 13,
    fontFamily: 'Poppins_600SemiBold',
    color: '#8F1568',
    textAlign: "center",
    lineHeight: 18
  },
  celda: {
    flex: 1,
    padding: 8,
    fontSize: 15,
    fontFamily: 'Poppins_500Medium',
    color: '#8F1568',
    textAlign: "center",
    lineHeight: 20
  },
  filaBotones: {
    flexDirection: "row",
    gap: 10,
  },
  botonEditar: {
    flex: 1,
    backgroundColor: "#F2E6FF",
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  botonEliminar: {
    flex: 1,
    backgroundColor: "#FFE6E6",
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
});
