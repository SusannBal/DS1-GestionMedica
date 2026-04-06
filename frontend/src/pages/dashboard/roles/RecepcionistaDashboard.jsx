import React, { useState, useEffect } from 'react';
import { 
  ChatBubbleLeftRightIcon, 
  UsersIcon, 
  CurrencyDollarIcon,
  BellIcon,
  ArrowRightCircleIcon
} from '@heroicons/react/24/outline';
import { agendaService } from '@/services/agenda';
import { facturacionService } from '@/services/facturacion';
import { notificacionService } from '@/services/notificacion';
import { useToast } from '@/contexts/ToastContext';
import Button from '@/components/ui/Button';

const RecepcionistaDashboard = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    pacientesHoyCount: 0,
    cobrosDiaSum: 0,
    alertasPendientes: []
  });

  useEffect(() => {
    const fetchRecepcionistaData = async () => {
      try {
        const hoy = new Date().toISOString().split('T')[0];
        
        const [consultas, facturasPagadas, alertas] = await Promise.all([
          agendaService.getAll({ fecha: hoy }),
          facturacionService.getAll({ fecha: hoy, estado: 'Pagada' }),
          notificacionService.getAlertasPendientes()
        ]);

        setData({
          pacientesHoyCount: consultas.length,
          cobrosDiaSum: facturasPagadas.reduce((acc, f) => acc + (f.montoTotal || 0), 0),
          alertasPendientes: alertas
        });
      } catch (err) {
        showToast('error', 'Error al cargar panel de recepción');
      } finally {
        setLoading(false);
      }
    };

    fetchRecepcionistaData();
  }, [showToast]);

  const cards = [
    { label: 'Pacientes Hoy', value: data.pacientesHoyCount, icon: UsersIcon, color: 'bg-primary-600' },
    { label: 'Cobros del Día', value: `$${data.cobrosDiaSum.toLocaleString()}`, icon: CurrencyDollarIcon, color: 'bg-emerald-500' },
    { label: 'Alertas WhatsApp', value: data.alertasPendientes.length, icon: ChatBubbleLeftRightIcon, color: 'bg-rose-500' },
  ];

  const simulateWhatsApp = async () => {
     try {
       await notificacionService.simulateWhatsApp({ pacienteId: 1, motivo: 'Cancelación Simulada' });
       showToast('success', 'Simulación de alerta enviada');
       // Refresh alerts
       const a = await notificacionService.getAlertasPendientes();
       setData(d => ({ ...d, alertasPendientes: a }));
     } catch (err) {
       showToast('error', 'Fallo en la simulación');
     }
  };

  if (loading) return <div className="animate-pulse space-y-8"><div className="grid grid-cols-1 md:grid-cols-3 gap-6">{[1, 2, 3].map(i => <div key={i} className="h-32 bg-neutral-100 rounded-xl"></div>)}</div></div>;

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-black text-neutral-800">Panel de Recepción</h2>
        <Button variant="warning" icon={ChatBubbleLeftRightIcon} onClick={simulateWhatsApp}>
          Simular WhatsApp
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map((card, i) => (
          <div key={i} className="bg-white p-8 rounded-2xl shadow-card border border-neutral-100">
             <div className="flex items-center justify-between mb-4">
                <div className={`${card.color} p-3 rounded-xl text-white shadow-lg`}>
                  <card.icon className="w-6 h-6" />
                </div>
                {i === 2 && data.alertasPendientes.length > 0 && (
                  <span className="flex h-3 w-3 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
                  </span>
                )}
             </div>
             <p className="text-xs font-bold text-neutral-400 uppercase tracking-widest">{card.label}</p>
             <p className="text-3xl font-black text-neutral-800 mt-1">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-3xl shadow-card border border-neutral-100 overflow-hidden">
           <div className="p-8 border-b border-neutral-50">
              <h3 className="text-lg font-bold text-neutral-800 flex items-center gap-2">
                <BellIcon className="w-6 h-6 text-rose-500" />
                Notificaciones Pendientes
              </h3>
           </div>
           <div className="p-8 space-y-4">
              {data.alertasPendientes.length === 0 ? (
                <p className="text-neutral-500 text-center py-8">No hay alertas de WhatsApp pendientes.</p>
              ) : (
                data.alertasPendientes.map(alerta => (
                  <div key={alerta.id} className="p-5 rounded-2xl border border-neutral-50 bg-neutral-50/50 flex items-start gap-4">
                     <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center text-rose-600 shrink-0">
                        <ChatBubbleLeftRightIcon className="w-5 h-5" />
                     </div>
                     <div className="flex-1">
                        <p className="text-sm font-bold text-neutral-800">{alerta.pacienteNombre}</p>
                        <p className="text-xs text-neutral-500 mt-1 leading-relaxed">{alerta.mensaje}</p>
                        <button className="text-[10px] font-bold text-primary-800 uppercase mt-4 flex items-center gap-1 hover:underline">
                           Liberar turno manualmente <ArrowRightCircleIcon className="w-4 h-4" />
                        </button>
                     </div>
                     <span className="text-[10px] font-bold text-neutral-400 whitespace-nowrap">
                        {new Date(alerta.fecha).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                     </span>
                  </div>
                ))
              )}
           </div>
        </div>

        <div className="bg-primary-900 rounded-3xl p-8 text-white relative flex flex-col justify-between">
           <h3 className="text-xl font-bold mb-4">Registro Rápido</h3>
           <p className="text-primary-100/60 text-sm leading-relaxed">
              Recuerda siempre verificar el nombre del paciente y la hora de su cita antes de enviarlo a triaje.
           </p>
           <div className="mt-8 space-y-3">
              <div className="p-4 rounded-xl bg-white/5 flex items-center justify-between text-xs font-bold uppercase tracking-widest text-primary-300">
                 <span>Estado API</span>
                 <span className="text-success-light">Online</span>
              </div>
              <div className="p-4 rounded-xl bg-white/5 flex items-center justify-between text-xs font-bold uppercase tracking-widest text-primary-300">
                 <span>WhatsApp Link</span>
                 <span className="text-white/60">Operativo</span>
              </div>
           </div>
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-primary-700/50 rounded-full blur-3xl pointer-events-none"></div>
        </div>
      </div>
    </div>
  );
};

export default RecepcionistaDashboard;
