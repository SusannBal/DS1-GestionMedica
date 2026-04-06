import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * @param {object[]} data     - Array of flat objects
 * @param {string}   filename - Without extension
 * @param {string[]} columns  - Column keys to include (defaults to all)
 * @param {string}   title    - Report title
 */
export function exportToPDF(data, filename = 'reporte', columns = [], title = 'Reporte') {
  const doc  = new jsPDF({ orientation: 'landscape' });
  const keys = columns.length > 0 ? columns : data.length > 0 ? Object.keys(data[0]) : [];

  doc.setFontSize(14);
  doc.text(title, 14, 15);
  doc.setFontSize(9);
  doc.setTextColor(100);
  doc.text(`Generado: ${new Date().toLocaleString('es-BO')}`, 14, 22);

  autoTable(doc, {
    startY: 28,
    head:   [keys],
    body:   data.map((row) => keys.map((k) => row[k] ?? '')),
    styles: { fontSize: 8 },
    headStyles: { fillColor: [30, 64, 175] }, // primary-800
  });

  doc.save(`${filename}.pdf`);
}
