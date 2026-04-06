import api from './api';
export const facturaService = {
  getAll: async (params) => { const { data } = await api.get('/Factura', { params }); return data; },
  getById: async (id) => { const { data } = await api.get(`/Factura/${id}`); return data; },
  create: async (payload) => { const { data } = await api.post('/Factura', payload); return data; },
  update: async (id, payload) => { const { data } = await api.put(`/Factura/${id}`, payload); return data; },
  resumenAnual: async (year) => { const { data } = await api.get(`/Factura/resumen/${year}`); return data; },
};
