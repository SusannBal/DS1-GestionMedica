import React, { useState, useEffect } from 'react';
import { 
  CalendarDaysIcon, 
  CheckCircleIcon, 
  ClockIcon, 
  UserGroupIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';
import { agendaService } from '@/services/agenda';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/contexts/ToastContext';
import { Link } from 'react-router-dom';

const MedicoDashboard = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    citasHoy: [],
    atendidosCount: 0,
    pendientesCount: 0,
    proximas: []
  });

  useEffect(() => {
    const fetchMedicoData = async () => {
      try {
        const hoy = new Date().toISOString().split('T')[0];
        const medicoId = user?.UsuarioId;

        if (!medicoId) return;

        // Step 3.1: Dashboard del Médico
        const allCitas = await agendaService.getByMedico(medicoId, { fecha: hoy });
        
        setData({
          citasHoy: allCitas,
          atendidosCount: allCitas.filter(c => c.estado === 'Atendido').length,
          pendientesCount: allCitas.filter(c => c.estado === 'Pendiente').length,
          proximas: allCitas.filter(c => c.estado === 'Pendiente').slice(0, 3)
        });
      } catch (err) {
        showToast('error', 'Error al cargar agenda del médico');
      } finally {
        setLoading(false);
      }
    };

    fetchMedicoData();
  }, [user, showToast]);

  const cards = [
    { label: 'Mis Citas Hoy', value: data.citasHoy.length, icon: CalendarDaysIcon, color: 'bg-indigo-500' },
    { label: 'Pacientes Atendidos', value: data.atendidosCount, icon: CheckCircleIcon, color: 'bg-emerald-500' },
    { label: 'Pendientes', value: data.pendientesCount, icon: ClockIcon, color: 'bg-amber-500' },
  ];

  if (loading) return <div className="animate-pulse space-y-8"><div className="grid grid-cols-1 md:grid-cols-3 gap-6">{[1, 2, 3].map(i => <div key={i} className="h-32 bg-neutral-100 rounded-xl"></div>)}</div></div>;

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map((card, i) => (
          <div key={i} className="bg-white p-8 rounded-2xl shadow-card border border-neutral-100 flex items-center gap-6">
            <div className={`${card.color} p-4 rounded-2xl text-white`}>
              <card.icon className="w-8 h-8" />
            </div>
            <div>
              <p className="text-xs font-bold text-neutral-400 uppercase tracking-widest">{card.label}</p>
              <p className="text-3xl font-black text-neutral-800 mt-1">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-2xl shadow-card p-8 border border-neutral-100">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-neutral-800">Citas de Hoy</h3>
            <Link to="/agenda" className="text-primary-800 text-sm font-bold flex items-center gap-2 hover:underline">
              Ver Agenda Completa <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>
          <div className="space-y-4">
            {data.citasHoy.length === 0 ? (
              <p className="text-neutral-500 text-center py-8">No hay citas programadas para hoy.</p>
            ) : (
              data.citasHoy.map((cita) => (
                <div key={cita.id} className="flex items-center justify-between p-4 rounded-xl border border-neutral-50 hover:bg-neutral-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-800 font-bold uppercase">
                      {cita.pacienteNombre?.charAt(0) || 'P'}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-neutral-800">{cita.pacienteNombre}</p>
                      <p className="text-xs text-neutral-500">{new Date(cita.fecha).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {cita.motivo || 'Consulta General'}</p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                    cita.estado === 'Atendido' ? 'bg-success/10 text-success' : 
                    cita.estado === 'En atención' ? 'bg-primary/10 text-primary-700' : 
                    'bg-neutral-100 text-neutral-500'
                  }`}>
                    {cita.estado}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-primary-900 rounded-3xl p-8 text-white relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <UserGroupIcon className="w-8 h-8 text-primary-300" />
              <h3 className="text-xl font-bold">Resumen de Atención</h3>
            </div>
            <p className="text-primary-100/70 text-sm leading-relaxed mb-6">
              Tienes {data.pendientesCount} pacientes esperando en sala de espera. Recuerda registrar el SOAP completo antes de finalizar cada consulta.
            </p>
            <div className="space-y-4">
              {data.proximas.map(prox => (
                <div key={prox.id} className="bg-white/10 p-4 rounded-2xl border border-white/10">
                  <p className="text-xs font-bold text-primary-300 uppercase">Siguiente Paciente</p>
                  <p className="text-lg font-bold mt-1">{prox.pacienteNombre}</p>
                  <p className="text-xs text-primary-100/60 mt-1">Estimado a las {new Date(prox.fecha).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-white/5 rounded-full blur-3xl"></div>
        </div>
      </div>
    </div>
  );
};

export default MedicoDashboard;
