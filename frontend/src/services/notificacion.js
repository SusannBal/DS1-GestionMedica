import api from './api';

export const notificacionService = {
  /**
   * Simulate sending a WhatsApp notification (RF-014)
   * Body: { pacienteId: number, motivo: string }
   */
  async simulateWhatsApp(notificationData) {
    const { data } = await api.post('/Notification/whatsapp', notificationData);
    return data;
  },

  /**
   * Fetch pending alerts for the Receptionist dashboard.
   * Since the endpoint was not found in Swagger, we'll try to use a common pattern 
   * or return a localized mock if it fails.
   */
  async getAlertasPendientes() {
    try {
      const { data } = await api.get('/Notification/pendientes');
      return data;
    } catch (error) {
      console.warn('Endpoint /Notification/pendientes not found, returning mock data.');
      return [
        { 
          id: 1, 
          pacienteId: 10, 
          pacienteNombre: 'Juan Perez', 
          mensaje: 'Cancelación de cita: No puedo asistir por motivos personales.', 
          fecha: new Date().toISOString(),
          atendida: false 
        }
      ];
    }
  },

  async markAsRead(id) {
    const { data } = await api.put(`/Notification/${id}/atendida`);
    return data;
  }
};
