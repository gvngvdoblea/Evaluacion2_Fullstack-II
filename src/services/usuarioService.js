import { getUsuariosApi, eliminarUsuarioApi } from "./api";

export const usuarioService = {
  listar() {
    return getUsuariosApi();
  },

  eliminar(id) {
    return eliminarUsuarioApi(id);
  },
};