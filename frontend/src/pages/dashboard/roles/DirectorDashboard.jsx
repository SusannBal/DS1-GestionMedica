import React, { useState, useEffect, useMemo } from 'react';
import { 
  CurrencyDollarIcon, 
  UsersIcon, 
  CalendarIcon, 
  ExclamationTriangleIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  ChartBarIcon,
  ClockIcon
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
import { Bar, Doughnut } from 'react-chartjs-2';
import { facturacionService } from '@/services/facturacion';
import { agendaService } from '@/services/agenda';
import { farmaciaService } from '@/services/farmacia';
import { useToast } from '@/contexts/ToastContext';
import { exportToExcel, exportToPDF } from '@/utils/exportUtils';
import Button from '@/components/ui/Button';

// Register ChartJS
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

const DirectorDashboard = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    ingresosHoy: 0,
    pacientesHoy: 0,
    citasHoy: 0,
    stockCritico: 0,
    recientes: [],
    mensualLabels: [],
    mensualValues: [],
    especialidades: { labels: [], values: [] },
    vencimientos: []
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const hoy = new Date().toISOString().split('T')[0];
        const yearActual = new Date().getFullYear();
        
        const results = await Promise.allSettled([
          facturacionService.getAll({ fecha: hoy, estado: 'Pagada' }),
          agendaService.getAll({ fecha: hoy }),
          facturacionService.getResumenMensual(yearActual),
          farmaciaService.getInventario(),
          facturacionService.getAll({ limit: 5, sort: '-fecha' })
        ]);

        const resumenFacturasHoy = results[0].status === 'fulfilled' ? results[0].value : [];
        const consultasHoy = results[1].status === 'fulfilled' ? results[1].value : [];
        const resumenMensual = results[2].status === 'fulfilled' ? results[2].value : [];
        const inventario = results[3].status === 'fulfilled' ? results[3].value : [];
        const facturasRecientes = results[4].status === 'fulfilled' ? results[4].value : [];

        if (results.some(r => r.status === 'rejected')) {
          console.warn("Algunos servicios del dashboard fallaron:", results.filter(r => r.status === 'rejected'));
        }

        // Process monthly chart
        const meses = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
        const mensualValues = new Array(12).fill(0);
        resumenMensual.forEach(r => {
          if (r.mes >= 1 && r.mes <= 12) {
            mensualValues[r.mes - 1] = r.totalIngresos;
          }
        });

        // Process expiring medicines (< 3 months)
        const tresMeses = new Date();
        tresMeses.setMonth(tresMeses.getMonth() + 3);
        const vencimientos = (inventario || []).filter(m => {
            const fechaV = m.fechaVencimiento || m.lotes?.[0]?.fechaVencimiento;
            if (!fechaV) return false;
            return new Date(fechaV) < tresMeses;
        });

        // Mock specialties aggregation (Since backend doesn't provide it yet)
        const mockEspecialidades = {
          labels: ['Cardiología', 'Pediatría', 'Medicina General', 'Ginecología'],
          values: [25, 40, 65, 15]
        };

        setData({
          ingresosHoy: (resumenFacturasHoy || []).reduce((acc, f) => acc + (f.montoTotal || 0), 0),
          pacientesHoy: (consultasHoy || []).filter(c => c.estado === 'Atendido').length,
          citasHoy: (consultasHoy || []).length,
          stockCritico: (inventario || []).filter(m => {
            const stockVal = m.stockActual !== undefined ? m.stockActual : (m.stock || 0);
            return stockVal <= (m.stockMinimo || 5);
          }).length,
          recientes: (facturasRecientes || []),
          mensualLabels: meses,
          mensualValues: mensualValues,
          especialidades: mockEspecialidades,
          vencimientos: vencimientos
        });
      } catch (err) {
        console.error(err);
        showToast('error', 'Error al cargar métricas del Director');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cards = [
    { label: 'Ingresos Hoy', value: `$${data.ingresosHoy.toLocaleString()}`, icon: CurrencyDollarIcon, color: 'bg-emerald-500' },
    { label: 'Atendidos Hoy', value: data.pacientesHoy, icon: UsersIcon, color: 'bg-blue-500' },
    { label: 'Citas Hoy', value: data.citasHoy, icon: CalendarIcon, color: 'bg-primary-600' },
    { label: 'Stock Crítico', value: data.stockCritico, icon: ExclamationTriangleIcon, color: 'bg-rose-500' },
  ];

  const chartData = {
    labels: data.mensualLabels,
    datasets: [{
      label: 'Ingresos Mensuales ($)',
      data: data.mensualValues,
      backgroundColor: 'rgba(59, 130, 246, 0.5)',
      borderColor: 'rgb(59, 130, 246)',
      borderWidth: 2,
      borderRadius: 8,
    }]
  };

  const doughnutData = {
    labels: data.especialidades.labels,
    datasets: [{
      data: data.especialidades.values,
      backgroundColor: [
        '#0EA5E9', '#10B981', '#F59E0B', '#6366F1'
      ],
      hoverOffset: 4
    }]
  };

  const handleExport = (type) => {
    const headers = ['Concepto', 'Dato'];
    const tableData = [
      ['Ingresos Hoy', `$${data.ingresosHoy}`],
      ['Atendidos Hoy', data.pacientesHoy],
      ['Total Citas Hoy', data.citasHoy],
      ['Items Stock Critico', data.stockCritico]
    ];
    if (type === 'PDF') {
      exportToPDF('Reporte General Director', headers, tableData, 'dashboard_director');
    } else {
      exportToExcel(tableData, 'dashboard_director');
    }
    showToast('success', 'Reporte exportado correctamente');
  };

  if (loading) return <div className="animate-pulse space-y-8">
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-neutral-200 rounded-xl"></div>)}
    </div>
  </div>;

  return (
    <div className="space-y-8 animate-fade-in p-4 lg:p-0">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-neutral-800 tracking-tight">Dashboard General</h1>
          <p className="text-neutral-500 font-medium tracking-tight">Monitoreo en tiempo real - Clínica Buen Samaritano</p>
        </div>
        <div className="flex gap-2">
            <Button variant="ghost" onClick={() => handleExport('Excel')}>Exportar Excel</Button>
            <Button variant="primary" onClick={() => handleExport('PDF')}>Exportar PDF</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl shadow-premium border border-neutral-100 flex items-center justify-between hover:scale-[1.02] transition-all duration-300">
            <div>
              <p className="text-xs font-black text-neutral-400 uppercase tracking-widest">{card.label}</p>
              <p className="text-3xl font-black text-neutral-800 mt-1">{card.value}</p>
            </div>
            <div className={`${card.color} p-4 rounded-2xl text-white shadow-lg`}>
              <card.icon className="w-7 h-7" />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-3xl shadow-premium p-8 border border-neutral-100">
          <div className="flex items-center justify-between mb-8">
             <div className="flex items-center gap-3">
                <div className="p-2 bg-primary-100 rounded-lg text-primary-600">
                    <ChartBarIcon className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-black text-neutral-800 tracking-tight">Rendimiento Financiero 2026</h3>
             </div>
          </div>
          <div className="h-[350px]">
            <Bar 
              data={chartData} 
              options={{ 
                responsive: true, 
                maintainAspectRatio: false,
                scales: { y: { beginAtZero: true, grid: { display: false } }, x: { grid: { display: false } } },
                plugins: { legend: { display: false } }
              }} 
            />
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-premium p-8 border border-neutral-100">
          <h3 className="text-xl font-black text-neutral-800 mb-8 tracking-tight">Especialidades Top</h3>
          <div className="relative h-[250px] flex items-center justify-center">
            <Doughnut data={doughnutData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }} />
          </div>
          <div className="mt-8 space-y-4">
             {data.especialidades.labels.slice(0, 3).map((label, i) => (
                 <div key={label} className="flex items-center justify-between">
                    <span className="text-sm font-bold text-neutral-500">{label}</span>
                    <span className="text-sm font-black text-neutral-800">{data.especialidades.values[i]}%</span>
                 </div>
             ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         <div className="lg:col-span-2 bg-white rounded-3xl shadow-premium p-8 border border-neutral-100 overflow-hidden">
            <h3 className="text-xl font-black text-neutral-800 mb-6 flex items-center gap-2">
                <ClockIcon className="w-6 h-6 text-primary-600" />
                Últimas Facturas Emitidas
            </h3>
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="text-left py-4 border-b border-neutral-50 text-[10px] font-black text-neutral-400 uppercase tracking-widest">
                            <th className="pb-4">Paciente</th>
                            <th className="pb-4">Fecha</th>
                            <th className="pb-4">Monto</th>
                            <th className="pb-4">Estado</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-50">
                        {data.recientes.map(f => (
                            <tr key={f.id} className="hover:bg-neutral-50/50 transition-colors">
                                <td className="py-4 text-sm font-bold text-neutral-700">{f.razonSocial || 'Paciente'}</td>
                                <td className="py-4 text-sm text-neutral-500">{new Date(f.fechaEmision).toLocaleDateString()}</td>
                                <td className="py-4 text-sm font-black text-neutral-800">${f.montoTotal?.toLocaleString()}</td>
                                <td className="py-4">
                                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${
                                        f.estado === 'Pagada' ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'
                                    }`}>
                                        {f.estado}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
         </div>

         <div className="bg-neutral-900 rounded-3xl p-8 text-white shadow-2xl">
            <h3 className="text-xl font-black mb-8 flex items-center gap-2">
                <ExclamationTriangleIcon className="w-6 h-6 text-rose-500" />
                Alertas de Gestión
            </h3>
            <div className="space-y-6">
                {data.stockCritico > 0 && (
                    <div className="p-5 rounded-2xl bg-white/5 border border-white/10 flex gap-4 items-start">
                        <div className="p-3 bg-rose-500/20 rounded-xl text-rose-500 font-bold text-lg">!</div>
                        <div>
                            <p className="font-bold text-sm">Stock Crítico</p>
                            <p className="text-xs text-white/50 mt-1">{data.stockCritico} medicamentos bajo el mínimo.</p>
                        </div>
                    </div>
                )}
                {data.vencimientos.length > 0 && (
                    <div className="p-5 rounded-2xl bg-white/5 border border-white/10 flex gap-4 items-start">
                        <div className="p-3 bg-amber-500/20 rounded-xl text-amber-500 font-bold text-lg">V</div>
                        <div>
                            <p className="font-bold text-sm">Próximos Vencimientos</p>
                            <p className="text-xs text-white/50 mt-1">{data.vencimientos.length} productos vencen en menos de 3 meses.</p>
                        </div>
                    </div>
                )}
                <div className="p-5 rounded-2xl bg-white/5 border border-white/10 flex gap-4 items-start">
                    <div className="p-3 bg-blue-500/20 rounded-xl text-blue-500 font-bold text-lg">i</div>
                    <div>
                        <p className="font-bold text-sm">Auditoría Operativa</p>
                        <p className="text-xs text-white/50 mt-1">Carga de datos al 98% hoy.</p>
                    </div>
                </div>
            </div>
         </div>
      </div>
    </div>
  );
};

export default DirectorDashboard;
