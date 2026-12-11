import {
  getProductosApi,
  getProductoByIdApi,
  crearProductoApi,
  actualizarProductoApi,
  eliminarProductoApi,
  getCategoriasApi,
} from "./api";

export const productoService = {
  listar(categoriaId = null) {
    return getProductosApi(categoriaId);
  },

  obtenerPorId(id) {
    return getProductoByIdApi(id);
  },

  crear(producto) {
    return crearProductoApi(producto);
  },

  actualizar(id, producto) {
    return actualizarProductoApi(id, producto);
  },

  eliminar(id) {
    return eliminarProductoApi(id);
  },

  listarCategorias() {
    return getCategoriasApi();
  },
};