import api from './api';

export const personalMedicoService = {
  async getAll() {
    const { data } = await api.get('/PersonalMedico');
    return data;
  },

  async getById(id) {
    const { data } = await api.get(`/PersonalMedico/${id}`);
    return data;
  },

  async create(medicoData) {
    const { data } = await api.post('/PersonalMedico', medicoData);
    return data;
  },

  async update(id, medicoData) {
    const { data } = await api.put(`/PersonalMedico/${id}`, medicoData);
    return data;
  },

  async delete(id) {
    const { data } = await api.delete(`/PersonalMedico/${id}`);
    return data;
  },

  // Specialties
  async getMedicoEspecialidades(medicoId) {
    const { data } = await api.get('/MedicoEspecialidad', { params: { medicoId } });
    return data;
  },

  async assignEspecialidad(medicoId, especialidadId) {
    const { data } = await api.post('/MedicoEspecialidad', { medicoId, especialidadId });
    return data;
  }
};
