import React, { useState, useEffect } from 'react';
import { 
  CalendarDaysIcon, 
  CheckCircleIcon, 
  ClockIcon, 
  UserGroupIcon,
  ArrowRightIcon,
  PlayIcon,
  PlusIcon
} from '@heroicons/react/24/outline';
import { consultaService } from '@/services/consulta';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/contexts/ToastContext';
import { Link, useNavigate } from 'react-router-dom';
import Button from '@/components/ui/Button';

const MedicoDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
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
        const medicoId = user?.medicoId || 0;
        if (!medicoId) {
            setLoading(false);
            return;
        }

        const hoy = new Date().toISOString().split('T')[0];
        
        // Use the specialized endpoint instead of filtering all consultas in the frontend
        // This is significantly more efficient and avoids the infinite loop
        const agenda = await consultaService.getByMedico(medicoId, { fecha: hoy });
        
        setData({
          citasHoy: agenda,
          atendidosCount: agenda.filter(c => c.estado === 'Atendido').length,
          pendientesCount: agenda.filter(c => c.estado === 'Pendiente').length,
          proximas: agenda.filter(c => c.estado === 'Pendiente').slice(0, 3)
        });
      } catch (err) {
        showToast('error', 'Error al cargar agenda del médico');
      } finally {
        setLoading(false);
      }
    };

    fetchMedicoData();
  }, [user?.medicoId, showToast]);

  const cards = [
    { label: 'Mis Citas Hoy', value: data.citasHoy.length, icon: CalendarDaysIcon, color: 'bg-indigo-500' },
    { label: 'Atendidos', value: data.atendidosCount, icon: CheckCircleIcon, color: 'bg-emerald-500' },
    { label: 'Pendientes', value: data.pendientesCount, icon: ClockIcon, color: 'bg-amber-500' },
  ];

  if (loading) return <div className="animate-pulse space-y-8"><div className="grid grid-cols-1 md:grid-cols-3 gap-6">{[1, 2, 3].map(i => <div key={i} className="h-32 bg-neutral-100 rounded-xl"></div>)}</div></div>;

  return (
    <div className="space-y-10 animate-fade-in pb-10">
      {/* Action Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
              <h2 className="text-2xl font-black text-neutral-800 tracking-tight">Panel de Control Médico</h2>
              <p className="text-neutral-500 text-sm font-medium">Gestión de consultas y atención al paciente</p>
          </div>
          <div className="flex gap-3 w-full md:w-auto">
              <Button variant="primary" icon={PlusIcon} onClick={() => navigate('/pacientes')} className="flex-1 md:flex-none shadow-primary-xl">Nueva Consulta</Button>
          </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map((card, i) => (
          <div key={i} className="bg-white p-8 rounded-[2.5rem] shadow-premium border border-neutral-100 flex items-center gap-6 group hover:border-primary-100 transition-all">
            <div className={`${card.color} p-4 rounded-2xl text-white shadow-lg`}>
              <card.icon className="w-8 h-8" />
            </div>
            <div>
              <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest leading-none">{card.label}</p>
              <p className="text-3xl font-black text-neutral-800 mt-1">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 bg-white rounded-[3rem] shadow-premium p-10 border border-neutral-100">
          <div className="flex items-center justify-between mb-10">
            <h3 className="text-xl font-black text-neutral-800 tracking-tight">Consultas de Hoy</h3>
            <Link to="/agenda" className="text-primary-800 text-xs font-black uppercase tracking-widest flex items-center gap-2 hover:gap-3 transition-all">
               Agenda Completa <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>
          
          <div className="space-y-6">
            {data.citasHoy.length === 0 ? (
              <div className="text-center py-20 border-2 border-dashed border-neutral-50 rounded-[2rem]">
                 <p className="text-neutral-400 font-bold">No tienes pacientes programados para hoy.</p>
              </div>
            ) : (
              data.citasHoy.map((cita) => (
                <div key={cita.id} className="flex items-center justify-between p-6 rounded-[2rem] border border-neutral-50 hover:bg-neutral-50/80 transition-all group">
                   <div className="flex items-center gap-5">
                      <div className="w-14 h-14 rounded-2xl bg-primary-100 text-primary-800 flex items-center justify-center font-black text-xl shadow-inner">
                         {cita.paciente?.persona?.nombre?.charAt(0) || 'P'}
                      </div>
                      <div>
                        <p className="font-black text-neutral-800 text-lg uppercase tracking-tight">{cita.paciente?.persona?.nombre} {cita.paciente?.persona?.apellido}</p>
                        <div className="flex items-center gap-4 mt-1">
                           <p className="text-xs font-bold text-neutral-500 flex items-center gap-1">
                              <ClockIcon className="w-3.5 h-3.5" />
                              {new Date(cita.fechaHora).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                           </p>
                           <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                              cita.estado === 'Atendido' ? 'bg-emerald-100 text-emerald-700' : 
                              cita.estado === 'En atención' ? 'bg-indigo-100 text-indigo-700' : 
                              'bg-neutral-100 text-neutral-500'
                           }`}>
                              {cita.estado}
                           </span>
                        </div>
                      </div>
                   </div>
                   
                   <div className="flex gap-2">
                       {cita.estado !== 'Atendido' ? (
                           <Button 
                              variant="primary" 
                              icon={PlayIcon} 
                              size="sm" 
                              onClick={() => navigate(`/consulta/nueva?pacienteId=${cita.pacienteId}&id=${cita.id}`)}
                              className="shadow-primary-lg"
                           >
                              Atender
                           </Button>
                       ) : (
                           <Button 
                              variant="ghost" 
                              size="sm" 
                              onClick={() => navigate(`/consulta/nueva?pacienteId=${cita.pacienteId}&id=${cita.id}`)}
                           >
                              Ver Detalle
                           </Button>
                       ) }
                   </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="flex flex-col gap-10">
            <div className="bg-primary-900 rounded-[3rem] p-10 text-white relative overflow-hidden shadow-indigo-xl">
               <div className="relative z-10 space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-white/10 rounded-2xl">
                       <UserGroupIcon className="w-8 h-8 text-primary-300" />
                    </div>
                    <h3 className="text-xl font-black tracking-tight">Sala de Espera</h3>
                  </div>
                  
                  <p className="text-primary-100/70 text-sm font-medium leading-relaxed">
                    Tienes <span className="text-white font-black">{data.pendientesCount} pacientes</span> esperando. El tiempo promedio de consulta es de 20 min.
                  </p>
                  
                  <div className="space-y-4 pt-4 border-t border-white/10">
                    {data.proximas.length > 0 ? data.proximas.map(prox => (
                      <div key={prox.id} className="bg-white/5 p-5 rounded-[1.5rem] border border-white/5 hover:bg-white/10 transition-all">
                        <p className="text-[10px] font-black text-primary-300 uppercase tracking-widest mb-1">Siguiente en Turno</p>
                        <p className="text-lg font-black tracking-tight">{prox.paciente?.persona?.nombre} {prox.paciente?.persona?.apellido}</p>
                      </div>
                    )) : (
                        <p className="text-xs text-white/40 font-bold uppercase tracking-widest text-center py-4">No hay pacientes próximos</p>
                    )}
                  </div>
               </div>
               <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-primary-800 rounded-full blur-3xl opacity-50"></div>
            </div>

            <div className="bg-white rounded-[3rem] p-10 border border-neutral-100 shadow-premium flex flex-col items-center justify-center text-center space-y-6">
                <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-[1.5rem] flex items-center justify-center">
                   <ClockIcon className="w-10 h-10" />
                </div>
                <div>
                   <h4 className="text-lg font-black text-neutral-800 tracking-tight">Registro Clínico SOAP</h4>
                   <p className="text-xs text-neutral-400 font-medium px-4 mt-2">Recuerda que una vez cerrada la consulta, el registro se vuelve inmutable por ley.</p>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default MedicoDashboard;
