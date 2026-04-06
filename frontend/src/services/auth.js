import api from './api';

const TOKEN_KEY  = 'token';
const USER_KEY   = 'user';

export const authService = {
  async login(username, password) {
    const { data } = await api.post('/Auth/login', { 
      Username: username, 
      Password: password 
    });
    // data = { token, rol, nombre }
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USER_KEY, JSON.stringify({ 
      nombre: data.nombre, 
      rol: data.rol, 
      id: data.usuarioId,
      medicoId: data.medicoId,
      accesoFinanzas: data.accesoFinanzas 
    }));
    return data;
  },

  logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },

  getToken() {
    return localStorage.getItem(TOKEN_KEY);
  },

  getUser() {
    try {
      return JSON.parse(localStorage.getItem(USER_KEY)) || null;
    } catch {
      return null;
    }
  },

  getRol() {
    return this.getUser()?.rol ?? null;
  },

  isAuthenticated() {
    return !!this.getToken();
  },
};
