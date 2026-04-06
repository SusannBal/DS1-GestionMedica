import api from './api';
import { exportToExcel } from '@/utils/exportExcel';
import { exportToPDF } from '@/utils/exportPDF';

export const reporteService = {
  resumenAnual: (year) => api.get(`/Factura/resumen/${year}`),
  exportarExcel: (data, filename) => exportToExcel(data, filename),
  exportarPDF: (data, filename, columns) => exportToPDF(data, filename, columns),
};
