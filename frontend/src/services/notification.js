import api from './api';
export const notificationService = {
  simularWhatsApp: (data) => api.post('/Notification/whatsapp', data),
};
