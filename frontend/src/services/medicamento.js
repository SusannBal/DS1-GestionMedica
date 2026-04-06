import api from './api';
export const medicamentoService = {
  getAll: async (params) => { const { data } = await api.get('/Medicamento', { params }); return data; },
  getById: async (id) => { const { data } = await api.get(`/Medicamento/${id}`); return data; },
  create: async (payload) => { const { data } = await api.post('/Medicamento', payload); return data; },
  update: async (id, payload) => { const { data } = await api.put(`/Medicamento/${id}`, payload); return data; },
  delete: async (id) => { const { data } = await api.delete(`/Medicamento/${id}`); return data; },
  descontarStock: async (id, cantidad) => { const { data } = await api.post(`/Medicamento/${id}/descontar`, { cantidad }); return data; },
  getMovimientos: async (params) => { const { data } = await api.get('/MovimientoInventario', { params }); return data; },
};
