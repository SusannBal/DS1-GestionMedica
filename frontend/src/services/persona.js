import api from './api';

export const personaService = {
  async getAll() {
    const { data } = await api.get('/Persona');
    return data;
  },

  async getById(id) {
    const { data } = await api.get(`/Persona/${id}`);
    return data;
  },

  async create(personaData) {
    const { data } = await api.post('/Persona', personaData);
    return data;
  },

  async update(id, personaData) {
    const { data } = await api.put(`/Persona/${id}`, personaData);
    return data;
  },

  async delete(id) {
    const { data } = await api.delete(`/Persona/${id}`);
    return data;
  }
};
