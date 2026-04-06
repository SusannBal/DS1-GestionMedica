import api from './api';

export const consultaService = {
  async getByPaciente(pacienteId, params = {}) {
    // GET /Consulta?pacienteId={id}&sort=-fecha
    const { data } = await api.get('/Consulta', { params: { ...params, pacienteId, sort: '-fecha' } });
    return data;
  },

  async getAll(params = {}) {
    // GET /AtencionMedica (or Consulta depending on mapping)
    const { data } = await api.get('/Consulta', { params });
    return data;
  },

  async getById(id) {
    const { data } = await api.get(`/Consulta/${id}`);
    return data;
  },

  async getByMedico(medicoId, params = {}) {
    // Step 3.1: Doctor exclusively sees their appointments
    const { data } = await api.get(`/Consulta/medico/${medicoId}`, { params });
    return data;
  },

  async create(consultaData) {
    // Step 12: POST /Consulta (SOAP)
    const { data } = await api.post('/Consulta', consultaData);
    return data;
  },

  async update(id, consultaData) {
    // Rule: Limited update (only "Fe de erratas" or derivation)
    // Step 12.9: PUT /Consulta/{id}
    const { data } = await api.put(`/Consulta/${id}`, consultaData);
    return data;
  },

  async uploadImages(consultaId, formData) {
    // Step 12.5: POST /Consulta/{id}/imagenes
    const { data } = await api.post(`/AtencionMedica/${consultaId}/imagenes`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return data;
  },

  // Diagnosis Flow (Step 12.6/12.7)
  async saveDiagnosis(diagnosticoData) {
    const { data } = await api.post('/Diagnostico', diagnosticoData);
    return data;
  },

  async linkDiagnosis(consultaId, diagnosticoId) {
    const { data } = await api.post('/DiagnosticoAtencion', { consultaId, diagnosticoId });
    return data;
  },

  // Recipe Flow (Step 12.8)
  async createRecipe(recipeData) {
    const { data } = await api.post('/Receta', recipeData);
    return data;
  },

  async addRecipeDetail(detailData) {
    const { data } = await api.post('/DetalleReceta', detailData);
    return data;
  }
};
