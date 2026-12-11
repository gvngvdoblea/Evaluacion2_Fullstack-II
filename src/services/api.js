const API_URL = "http://localhost:8080/api/v1";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const handleResponse = async (response) => {
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || data.message || `Error ${response.status}`);
  }
  return data;
};

export const loginApi = (correo, password) =>
  fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ correo, password }),
  }).then(handleResponse);

export const registerApi = (datos) =>
  fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos),
  }).then(handleResponse);

export const getProductosApi = (categoriaId = null) => {
  const url = categoriaId
    ? `${API_URL}/productos?categoriaId=${categoriaId}`
    : `${API_URL}/productos`;
  return fetch(url).then(handleResponse);
};

export const getProductoByIdApi = (id) =>
  fetch(`${API_URL}/productos/${id}`).then(handleResponse);

export const crearProductoApi = (producto) =>
  fetch(`${API_URL}/productos`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(producto),
  }).then(handleResponse);

export const actualizarProductoApi = (id, producto) =>
  fetch(`${API_URL}/productos/${id}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(producto),
  }).then(handleResponse);

export const eliminarProductoApi = (id) =>
  fetch(`${API_URL}/productos/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  }).then(handleResponse);

export const getCategoriasApi = () =>
  fetch(`${API_URL}/categorias`).then(handleResponse);

export const crearBoletaApi = (boleta) =>
  fetch(`${API_URL}/boletas`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(boleta),
  }).then(handleResponse);

export const getBoletasApi = () =>
  fetch(`${API_URL}/boletas`, {
    headers: getAuthHeaders(),
  }).then(handleResponse);

export const getMisBoletasApi = () =>
  fetch(`${API_URL}/boletas/mis-boletas`, {
    headers: getAuthHeaders(),
  }).then(handleResponse);

export const getUsuariosApi = () =>
  fetch(`${API_URL}/usuarios`, {
    headers: getAuthHeaders(),
  }).then(handleResponse);

export const eliminarUsuarioApi = (id) =>
  fetch(`${API_URL}/usuarios/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  }).then(handleResponse);