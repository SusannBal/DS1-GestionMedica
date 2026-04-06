import React, { useState, useEffect } from 'react';
import { 
  ChartBarIcon, 
  ArrowDownTrayIcon, 
  FunnelIcon,
  CalendarIcon,
  CurrencyDollarIcon,
  DocumentChartBarIcon
} from '@heroicons/react/24/outline';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  BarElement, 
  Title, 
  Tooltip, 
  Legend, 
  ArcElement, 
  PointElement, 
  LineElement 
} from 'chart.js';
import { Bar, Line, Pie } from 'react-chartjs-2';
import { facturacionService } from '@/services/facturacion';
import { agendaService } from '@/services/agenda';
import { useToast } from '@/contexts/ToastContext';
import { exportToExcel, exportToPDF } from '@/utils/exportUtils';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

const ReportesFinancieros = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [year, setYear] = useState(new Date().getFullYear());
  const [data, setData] = useState({
    mensual: [],
    diario: [],
    especialidades: { labels: [], values: [] },
    resumen: { total: 0, cantidad: 0 }
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resumenAnual, facturasAnuales, consultas] = await Promise.all([
        facturacionService.getResumenMensual(year),
        facturacionService.getAll({ year }),
        agendaService.getAll()
      ]);

      // Process Monthly
      const meses = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
      const mensualValues = new Array(12).fill(0);
      resumenAnual.forEach(r => { mensualValues[r.mes - 1] = r.totalIngresos; });

      // Process Specialties (using Consulta information from Facturas)
      const specMap = {};
      facturasAnuales.forEach(f => {
        const specName = f.consulta?.especialidadDerivacion || 'Consulta General'; // Fallback
        specMap[specName] = (specMap[specName] || 0) + f.montoTotal;
      });

      const specialData = {
          labels: Object.keys(specMap).length > 0 ? Object.keys(specMap) : ['Sin Datos'],
          values: Object.values(specMap).length > 0 ? Object.values(specMap) : [0]
      };

      setData({
        mensual: { labels: meses, values: mensualValues },
        resumen: {
            total: resumenAnual.reduce((acc, r) => acc + r.totalIngresos, 0),
            cantidad: resumenAnual.reduce((acc, r) => acc + r.cantidadFacturas, 0)
        },
        especialidades: specialData
      });
    } catch (err) {
      showToast('error', 'Error al generar reportes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [year]);

  const handleExport = (type) => {
    const headers = ['Mes', 'Ingresos'];
    const tableData = data.mensual.labels.map((m, i) => [m, `$${data.mensual.values[i]}`]);
    const fileName = `Reporte_Financiero_${year}`;
    
    if (type === 'PDF') {
      exportToPDF(`Reporte Financiero Anual ${year}`, headers, tableData, fileName);
    } else {
      exportToExcel(tableData, fileName);
    }
    showToast('success', 'Reporte exportado.');
  };

  if (loading) return <div className="animate-pulse h-screen bg-neutral-50 rounded-3xl"></div>;

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-neutral-800 tracking-tight flex items-center gap-3">
             <DocumentChartBarIcon className="w-9 h-9 text-primary-800" />
             Reportes Estadísticos y Financieros
          </h1>
          <p className="text-neutral-500 font-medium mt-1">Análisis profundo de rendimientos, ingresos y ocupación institucional</p>
        </div>
        <div className="flex items-center gap-3 bg-white p-2 rounded-2xl shadow-premium border border-neutral-100">
           <Input 
             type="number" 
             value={year} 
             onChange={(e) => setYear(e.target.value)} 
             className="w-24 !mb-0 border-none bg-neutral-50"
           />
           <Button variant="primary" size="sm" onClick={() => fetchData()}>Refrescar</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
         <div className="bg-primary-900 rounded-[2.5rem] p-10 text-white shadow-2xl relative overflow-hidden group">
            <div className="absolute -right-4 -top-4 w-32 h-32 bg-white/5 rounded-full group-hover:scale-125 transition-transform duration-500"></div>
            <p className="text-xs font-black uppercase tracking-widest text-white/40">Ingreso Total Anual</p>
            <h2 className="text-5xl font-black mt-2 tracking-tighter">${data.resumen.total?.toLocaleString()}</h2>
            <div className="flex items-center gap-2 mt-6 text-emerald-400">
                <ChartBarIcon className="w-5 h-5" />
                <span className="text-xs font-bold uppercase tracking-widest">{data.resumen.cantidad} Facturas Emitidas</span>
            </div>
         </div>

         <div className="md:col-span-2 bg-white rounded-[2.5rem] shadow-premium p-10 border border-neutral-100">
            <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-black text-neutral-800 tracking-tight flex items-center gap-3">
                   <div className="p-2 bg-primary-50 rounded-xl text-primary-600">
                       <CalendarIcon className="w-5 h-5" />
                   </div>
                   Evolución de Ingresos Mensuales
                </h3>
                <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={() => handleExport('Excel')}>Excel</Button>
                    <Button variant="primary" size="sm" onClick={() => handleExport('PDF')}>PDF</Button>
                </div>
            </div>
            <div className="h-[250px]">
                <Bar 
                    data={{
                        labels: data.mensual.labels,
                        datasets: [{
                            label: 'Ingresos ($)',
                            data: data.mensual.values,
                            backgroundColor: '#0EA5E9',
                            borderRadius: 12,
                            barThickness: 24,
                        }]
                    }}
                    options={{ 
                        responsive: true, 
                        maintainAspectRatio: false,
                        scales: { y: { grid: { display: false } }, x: { grid: { display: false } } },
                        plugins: { legend: { display: false } }
                    }}
                />
            </div>
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white rounded-[2.5rem] shadow-premium p-10 border border-neutral-100">
              <h3 className="text-xl font-black text-neutral-800 mb-8 tracking-tight flex items-center gap-3">
                 <div className="p-2 bg-emerald-50 rounded-xl text-emerald-600">
                     <CurrencyDollarIcon className="w-5 h-5" />
                 </div>
                 Ingresos por Especialidad
              </h3>
              <div className="h-[300px]">
                  <Pie 
                    data={{
                        labels: data.especialidades.labels,
                        datasets: [{
                            data: data.especialidades.values,
                            backgroundColor: ['#0EA5E9', '#10B981', '#F59E0B', '#E11D48'],
                        }]
                    }}
                    options={{ responsive: true, maintainAspectRatio: false }}
                  />
              </div>
          </div>

          <div className="bg-neutral-50 rounded-[2.5rem] p-10 border border-neutral-200">
              <h3 className="text-xl font-black text-neutral-800 mb-8 tracking-tight flex items-center gap-3 font-black text-neutral-800">
                 Resumen Operativo
              </h3>
              <div className="space-y-6">
                 {[
                     { label: 'Promedio Mensual', value: `$${(data.resumen.total / 12).toFixed(2)}` },
                     { label: 'Ingreso Máximo', value: `$${Math.max(...data.mensual.values).toLocaleString()}` },
                     { label: 'Total de Cobros', value: data.resumen.cantidad },
                     { label: 'Estimado Próximo Mes', value: `$${(Math.max(...data.mensual.values) * 0.95).toFixed(2)}` }
                 ].map(item => (
                     <div key={item.label} className="flex items-center justify-between pb-4 border-b border-neutral-200 last:border-0 last:pb-0">
                         <span className="text-sm font-bold text-neutral-500 uppercase tracking-widest">{item.label}</span>
                         <span className="text-lg font-black text-neutral-800 tracking-tighter">{item.value}</span>
                     </div>
                 ))}
              </div>
          </div>
      </div>
    </div>
  );
};

export default ReportesFinancieros;
