import { format, parseISO, isValid } from 'date-fns';
import { es } from 'date-fns/locale';

export const formatDate = (dateStr) => {
  try {
    const d = typeof dateStr === 'string' ? parseISO(dateStr) : dateStr;
    return isValid(d) ? format(d, 'dd/MM/yyyy', { locale: es }) : '–';
  } catch { return '–'; }
};

export const formatDateTime = (dateStr) => {
  try {
    const d = typeof dateStr === 'string' ? parseISO(dateStr) : dateStr;
    return isValid(d) ? format(d, 'dd/MM/yyyy HH:mm', { locale: es }) : '–';
  } catch { return '–'; }
};

export const formatCurrency = (amount, currency = 'BOB') =>
  new Intl.NumberFormat('es-BO', { style: 'currency', currency }).format(amount ?? 0);

export const formatTime = (dateStr) => {
  try {
    const d = typeof dateStr === 'string' ? parseISO(dateStr) : dateStr;
    return isValid(d) ? format(d, 'HH:mm') : '–';
  } catch { return '–'; }
};

export const toISODate = (date) => {
  try {
    return format(date instanceof Date ? date : parseISO(date), 'yyyy-MM-dd');
  } catch { return ''; }
};

export const edad = (fechaNacimiento) => {
  try {
    const born = parseISO(fechaNacimiento);
    const now  = new Date();
    let age = now.getFullYear() - born.getFullYear();
    const mon = now.getMonth() - born.getMonth();
    if (mon < 0 || (mon === 0 && now.getDate() < born.getDate())) age--;
    return age;
  } catch { return '–'; }
};
