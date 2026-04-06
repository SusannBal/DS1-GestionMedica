import React, { useState, useEffect } from 'react';
import { 
  HeartIcon, 
  UserGroupIcon, 
  BeakerIcon, 
  ClipboardDocumentCheckIcon 
} from '@heroicons/react/24/outline';
import { triajeService } from '@/services/triaje';
import { agendaService } from '@/services/agenda';
import { useToast } from '@/contexts/ToastContext';
import { Link } from 'react-router-dom';

const EnfermeraDashboard = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    enEsperaCount: 0,
    triajesHoyCount: 0,
    ultimosTriajes: [],
    pendientes: []
  });

  useEffect(() => {
    const fetchEnfermeraData = async () => {
      try {
        const hoy = new Date().toISOString().split('T')[0];
        
        // Fetch all appointments for today
        const [citasHoy, triajesHoy] = await Promise.all([
          agendaService.getAll({ fecha: hoy }),
          triajeService.getAll({ fecha: hoy })
        ]);

        // Filter and cross-reference to find pending triage
        const triajePacienteIds = new Set(triajesHoy.map(t => t.pacienteId));
        const pendientes = citasHoy.filter(c => c.estado === 'Pendiente' && !triajePacienteIds.has(c.pacienteId));

        setData({
          enEsperaCount: pendientes.length,
          triajesHoyCount: triajesHoy.length,
          ultimosTriajes: triajesHoy.slice(0, 5),
          pendientes: pendientes.slice(0, 5)
        });
      } catch (err) {
        showToast('error', 'Error al cargar datos de enfermería');
      } finally {
        setLoading(false);
      }
    };

    fetchEnfermeraData();
  }, [showToast]);

  const cards = [
    { label: 'Pacientes en Espera', value: data.enEsperaCount, icon: UserGroupIcon, color: 'bg-amber-500' },
    { label: 'Triajes hoy', value: data.triajesHoyCount, icon: HeartIcon, color: 'bg-rose-500' },
  ];

  if (loading) return <div className="animate-pulse space-y-8"><div className="grid grid-cols-1 md:grid-cols-2 gap-6">{[1, 2].map(i => <div key={i} className="h-32 bg-neutral-100 rounded-xl"></div>)}</div></div>;

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {cards.map((card, i) => (
          <div key={i} className="bg-white p-8 rounded-2xl shadow-card border border-neutral-100 flex items-center gap-6">
            <div className={`${card.color} p-4 rounded-2xl text-white`}>
              <card.icon className="w-8 h-8" />
            </div>
            <div>
              <p className="text-xs font-bold text-neutral-400 uppercase tracking-widest">{card.label}</p>
              <p className="text-4xl font-black text-neutral-800 mt-1">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-card border border-neutral-100 overflow-hidden">
          <div className="p-8 border-b border-neutral-50 flex items-center justify-between">
            <h3 className="text-xl font-bold text-neutral-800">Pendientes de Signos Vitales</h3>
            <Link to="/triaje" className="text-sm font-bold text-primary-800 hover:underline">Registrar Triaje</Link>
          </div>
          <div className="p-8 space-y-4">
            {data.pendientes.length === 0 ? (
              <p className="text-neutral-500 text-center py-8">No hay pacientes esperando triaje.</p>
            ) : (
              data.pendientes.map((paciente) => (
                <div key={paciente.id} className="flex items-center justify-between p-4 rounded-xl bg-amber-50/50 border border-amber-100">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-amber-200 flex items-center justify-center text-amber-800 font-bold">
                      {paciente.pacienteNombre?.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-neutral-800">{paciente.pacienteNombre}</p>
                      <p className="text-xs text-neutral-500">{paciente.medicoNombre} • {new Date(paciente.fecha).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                  </div>
                  <Link 
                    to="/triaje" 
                    state={{ pacienteId: paciente.pacienteId, consultaId: paciente.id }}
                    className="p-2 rounded-lg bg-amber-500 text-white hover:bg-amber-600 transition-colors shadow-lg shadow-amber-200"
                  >
                    <HeartIcon className="w-5 h-5" />
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="space-y-8">
           <div className="bg-white rounded-2xl shadow-card p-8 border border-neutral-100">
            <h3 className="text-lg font-bold text-neutral-800 mb-6 flex items-center gap-2">
              <ClipboardDocumentCheckIcon className="w-5 h-5 text-emerald-500" />
              Recientes
            </h3>
            <div className="space-y-4">
              {data.ultimosTriajes.map(t => (
                <div key={t.id} className="flex items-center gap-3 text-sm">
                  <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                  <p className="text-neutral-600 truncate">{t.pacienteNombre || 'Paciente Registrado'}</p>
                  <span className="text-[10px] text-neutral-400 ml-auto">{new Date(t.fecha).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              ))}
            </div>
           </div>

           <div className="bg-primary-900 rounded-3xl p-8 text-white relative overflow-hidden">
             <BeakerIcon className="w-12 h-12 text-primary-300 mb-4" />
             <h4 className="text-lg font-bold">Protocolo de Emergencia</h4>
             <p className="text-primary-100/60 text-xs mt-2 leading-relaxed">
               En caso de signos vitales fuera de rango (Hipotensión &lt; 90/60 o Saturación &lt; 90%), notificar inmediatamente al médico de turno.
             </p>
             <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/5 rounded-full blur-2xl"></div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default EnfermeraDashboard;
