import api from './api';

export const farmaciaService = {
  async getAll(params = {}) {
    // GET /Medicamento
    const { data } = await api.get('/Medicamento', { params });
    return data;
  },

  async getById(id) {
    const { data } = await api.get(`/Medicamento/${id}`);
    return data;
  },

  async create(medicamentoData) {
    const { data } = await api.post('/Medicamento', medicamentoData);
    return data;
  },

  async updateStock(id, cantidad) {
    // Step 13: PUT /Medicamento/{id}/stock
    const { data } = await api.put(`/Medicamento/${id}/stock`, { cantidad });
    return data;
  },

  async getVentas(params = {}) {
    // GET /Venta (Pharmacy sales)
    const { data } = await api.get('/Venta', { params });
    return data;
  },

  async registrarVenta(ventaData) {
    const { data } = await api.post('/Venta', ventaData);
    return data;
  },

  async getInventario() {
    const { data } = await api.get('/Medicamento');
    return data;
  }
};
