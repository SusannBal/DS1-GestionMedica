import api from './api';

export const facturacionService = {
  async getAll(params = {}) {
    // GET /Factura
    const { data } = await api.get('/Factura', { params });
    return data;
  },

  async getById(id) {
    const { data } = await api.get(`/Factura/${id}`);
    return data;
  },

  async create(facturaData) {
    // Step 14: POST /Factura
    const { data } = await api.post('/Factura', facturaData);
    return data;
  },

  async getIngresosHoy() {
    // Step 1.1 Dashboard: GET /Factura (fecha=hoy)
    const hoy = new Date().toISOString().split('T')[0];
    const { data } = await api.get('/Factura', { params: { fecha: hoy } });
    // Suma en frontend
    return data.reduce((acc, f) => acc + (f.montoTotal || 0), 0);
  },

  async getResumenMensual(year) {
    // Dashboard: GET /Factura/resumen/{year}
    const { data } = await api.get(`/Factura/resumen/${year}`);
    return data;
  },

  async getByDateRange(fechaInicio, fechaFin) {
    // GET /Factura?fechaInicio=...&fechaFin=...
    const { data } = await api.get('/Factura', { params: { fechaInicio, fechaFin } });
    return data;
  },

  async applyDiscount(id, discountData) {
    // Rule: Director only (Step 14.3)
    // PUT /Factura/{id}/descuento
    const { data } = await api.put(`/Factura/${id}/descuento`, discountData);
    return data;
  }
};
