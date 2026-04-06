import api from './api';

export const especialidadService = {
  async getAll() {
    const { data } = await api.get('/Especialidad');
    return data;
  },

  async getById(id) {
    const { data } = await api.get(`/Especialidad/${id}`);
    return data;
  },

  async create(especialidadData) {
    const { data } = await api.post('/Especialidad', especialidadData);
    return data;
  },

  async update(id, especialidadData) {
    const { data } = await api.put(`/Especialidad/${id}`, especialidadData);
    return data;
  },

  async delete(id) {
    const { data } = await api.delete(`/Especialidad/${id}`);
    return data;
  }
};
