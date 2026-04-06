import { exportToExcel } from '@/utils/exportExcel';
import { exportToPDF }   from '@/utils/exportPDF';

export function useExport() {
  const toExcel = (data, filename = 'reporte') => {
    exportToExcel(data, filename);
  };

  const toPDF = (data, filename = 'reporte', columns = []) => {
    exportToPDF(data, filename, columns);
  };

  return { toExcel, toPDF };
}
