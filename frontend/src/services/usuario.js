import api from './api';

export const usuarioService = {
  async getAll() {
    const { data } = await api.get('/Usuario');
    return data;
  },

  async getById(id) {
    const { data } = await api.get(`/Usuario/${id}`);
    return data;
  },

  async create(usuarioData) {
    const { data } = await api.post('/Usuario', usuarioData);
    return data;
  },

  async update(id, usuarioData) {
    const { data } = await api.put(`/Usuario/${id}`, usuarioData);
    return data;
  },

  async delete(id) {
    const { data } = await api.delete(`/Usuario/${id}`);
    return data;
  },

  // Role management
  async getRoles() {
    const { data } = await api.get('/Rol');
    return data;
  },

  async getUsuarioRoles(usuarioId) {
    const { data } = await api.get('/UsuarioRol', { params: { usuarioId } });
    return data;
  },

  async assignRole(usuarioId, rolId) {
    const { data } = await api.post('/UsuarioRol', { usuarioId, rolId });
    return data;
  },

  async removeRole(id) {
    const { data } = await api.delete(`/UsuarioRol/${id}`);
    return data;
  }
};
