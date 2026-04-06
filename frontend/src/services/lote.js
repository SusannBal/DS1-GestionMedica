import api from './api';

export const loteService = {
  async getAll() {
    const { data } = await api.get('/Lote');
    return data;
  },

  async getById(id) {
    const { data } = await api.get(`/Lote/${id}`);
    return data;
  },

  async create(payload) {
    const { data } = await api.post('/Lote', payload);
    return data;
  },

  async update(id, payload) {
    const { data } = await api.put(`/Lote/${id}`, payload);
    return data;
  },

  async delete(id) {
    const { data } = await api.delete(`/Lote/${id}`);
    return data;
  }
};
