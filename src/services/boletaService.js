import { crearBoletaApi, getBoletasApi, getMisBoletasApi } from "./api";

export const boletaService = {
  crearDesdeCarrito(carrito, direccionEntrega = "") {
    const payload = {
      direccionEntrega,
      items: carrito.map((item) => ({
        productoId: item.id,
        cantidad: item.cantidad,
      })),
    };
    return crearBoletaApi(payload);
  },

  listarTodas() {
    return getBoletasApi();
  },

  listarMias() {
    return getMisBoletasApi();
  },
};