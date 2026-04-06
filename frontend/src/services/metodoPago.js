import api from './api';

export const metodoPagoService = {
  async getAll(params = {}) {
    const { data } = await api.get('/MetodoPago', { params });
    return data;
  },

  async getById(id) {
    const { data } = await api.get(`/MetodoPago/${id}`);
    return data;
  },

  async create(metodoPagoData) {
    const { data } = await api.post('/MetodoPago', metodoPagoData);
    return data;
  },

  async update(id, metodoPagoData) {
    const { data } = await api.put(`/MetodoPago/${id}`, metodoPagoData);
    return data;
  },

  async delete(id) {
    const { data } = await api.delete(`/MetodoPago/${id}`);
    return data;
  }
};
