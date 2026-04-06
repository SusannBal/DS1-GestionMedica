import api from './api';

export const agendaService = {
  async getAll(params = {}) {
    // GET /Consulta with filters (fecha, estado, pacienteId, limit, sort)
    const { data } = await api.get('/Consulta', { params });
    return data;
  },

  async getById(id) {
    const { data } = await api.get(`/Consulta/${id}`);
    return data;
  },

  async getByMedico(medicoId, params = {}) {
    // Step 3.1: GET /Consulta/medico/{medicoId}
    const { data } = await api.get(`/Consulta/medico/${medicoId}`, { params });
    return data;
  },

  async create(appointmentData) {
    // Step 10: POST /Consulta
    const { data } = await api.post('/Consulta', appointmentData);
    return data;
  },

  async update(id, appointmentData) {
    // Step 10: PUT /Consulta/{id} - Change time, doctor, or status
    const { data } = await api.put(`/Consulta/${id}`, appointmentData);
    return data;
  },

  async cancel(id) {
    // Specific cancel method for turn release
    return this.update(id, { estado: 'Cancelada' });
  },

  async getWhatsAppAlerts() {
    // Step 6.4: Retrieving pending mockup alerts
    const { data } = await api.get('/Notification/pendientes');
    return data;
  },

  async markAlertAsAtended(id) {
    // PUT /Notification/{id}/atendida
    const { data } = await api.put(`/Notification/${id}/atendida`);
    return data;
  },

  async simulateWhatsAppAlert(telefono, mensaje) {
    // Step 6.4: POST /Notification/whatsapp
    const { data } = await api.post('/Notification/whatsapp', { telefono, mensaje });
    return data;
  }
};
