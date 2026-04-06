import * as XLSX from 'xlsx';

/**
 * @param {object[]} data - Array of flat objects
 * @param {string}   filename - Without extension
 */
export function exportToExcel(data, filename = 'reporte') {
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Datos');
  XLSX.writeFile(wb, `${filename}.xlsx`);
}
