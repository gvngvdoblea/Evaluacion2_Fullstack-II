import { loginApi, registerApi } from "./api";

const TOKEN_KEY = "token";
const USER_KEY = "bajon_user";

export const authService = {
  async login(correo, password) {
    const data = await loginApi(correo, password);
    this.saveSession(data);
    return data;
  },

  async register(formData) {
    const data = await registerApi(formData);
    this.saveSession(data);
    return data;
  },

  saveSession(data) {
    if (data?.token) {
      localStorage.setItem(TOKEN_KEY, data.token);
    }
    const user = {
      id: data.id,
      nombre: data.nombre,
      apellidos: data.apellidos,
      correo: data.correo,
      rol: data.rol,
    };
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    return user;
  },

  logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },

  getToken() {
    return localStorage.getItem(TOKEN_KEY);
  },

  getUser() {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  },

  isAuthenticated() {
    return Boolean(this.getToken() && this.getUser());
  },
};