import api from './api';

export const triajeService = {
  async getAll(params = {}) {
    // GET /Triaje with optional filters
    const { data } = await api.get('/Triaje', { params });
    return data;
  },

  async getById(id) {
    const { data } = await api.get(`/Triaje/${id}`);
    return data;
  },

  async getByPaciente(pacienteId, params = {}) {
    // GET /Triaje?pacienteId={id} (Historial)
    const { data } = await api.get('/Triaje', { params: { ...params, pacienteId } });
    return data;
  },

  async create(triajeData) {
    // Step 11: POST /Triaje (Solo POST, nunca PUT)
    const { data } = await api.post('/Triaje', triajeData);
    return data;
  }
};
