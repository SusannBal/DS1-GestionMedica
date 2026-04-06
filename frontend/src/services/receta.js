import api from './api';
export const recetaService = {
  getAll: async (params) => { const { data } = await api.get('/Receta', { params }); return data; },
  getPendientes: async () => { const { data } = await api.get('/Receta', { params: { estado: 'Pendiente' } }); return data; },
  getById: async (id) => { const { data } = await api.get(`/Receta/${id}`); return data; },
  create: async (payload) => { const { data } = await api.post('/Receta', payload); return data; },
  update: async (id, payload) => { const { data } = await api.put(`/Receta/${id}`, payload); return data; },
};
