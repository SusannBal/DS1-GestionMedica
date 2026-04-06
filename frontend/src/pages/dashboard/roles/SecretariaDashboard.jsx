import React, { useState, useEffect } from 'react';
import { 
  CalendarIcon, 
  UserPlusIcon, 
  BanknotesIcon, 
  ClockIcon,
  PlusCircleIcon
} from '@heroicons/react/24/outline';
import { agendaService } from '@/services/agenda';
import { pacienteService } from '@/services/paciente';
import { facturacionService } from '@/services/facturacion';
import { useToast } from '@/contexts/ToastContext';
import { Link } from 'react-router-dom';
import Button from '@/components/ui/Button';

const SecretariaDashboard = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    citasHoyCount: 0,
    pacientesNuevosCount: 0,
    cobrosPendientesSum: 0,
    citasRecientes: []
  });

  useEffect(() => {
    const fetchSecretariaData = async () => {
      try {
        const hoy = new Date().toISOString().split('T')[0];
        
        const [citasHoy, pacientesNuevos, facturasPendientes] = await Promise.all([
          agendaService.getAll({ fecha: hoy }),
          pacienteService.getAll({ fechaRegistro: hoy }), // Assuming backend supports this filter
          facturacionService.getAll({ estado: 'Pendiente' })
        ]);

        setData({
          citasHoyCount: citasHoy.length,
          pacientesNuevosCount: (pacientesNuevos || []).length,
          cobrosPendientesSum: (facturasPendientes || []).reduce((acc, f) => acc + (f.montoTotal || 0), 0),
          citasRecientes: citasHoy.slice(0, 5)
        });
      } catch (err) {
        showToast('error', 'Error al cargar datos de secretaría');
      } finally {
        setLoading(false);
      }
    };

    fetchSecretariaData();
  }, [showToast]);

  const cards = [
    { label: 'Citas Hoy', value: data.citasHoyCount, icon: CalendarIcon, color: 'bg-indigo-500' },
    { label: 'Pacientes Nuevos', value: data.pacientesNuevosCount, icon: UserPlusIcon, color: 'bg-emerald-500' },
    { label: 'Cobros Pendientes', value: `$${data.cobrosPendientesSum.toLocaleString()}`, icon: BanknotesIcon, color: 'bg-amber-500' },
  ];

  if (loading) return <div className="animate-pulse space-y-8"><div className="grid grid-cols-1 md:grid-cols-3 gap-6">{[1, 2, 3].map(i => <div key={i} className="h-32 bg-neutral-100 rounded-xl"></div>)}</div></div>;

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-neutral-800">Panel de Control General</h2>
          <p className="text-neutral-500 text-sm">Gestiona la agenda y registros del día.</p>
        </div>
        <div className="flex gap-3">
          <Link to="/pacientes">
             <Button variant="primary" icon={UserPlusIcon}>Nuevo Paciente</Button>
          </Link>
          <Link to="/agenda">
             <Button variant="ghost" icon={PlusCircleIcon}>Agendar Cita</Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map((card, i) => (
          <div key={i} className="bg-white p-8 rounded-2xl shadow-card border border-neutral-100">
            <div className={`p-3 rounded-xl ${card.color} text-white w-fit mb-4 shadow-lg`}>
              <card.icon className="w-6 h-6" />
            </div>
            <p className="text-xs font-bold text-neutral-400 uppercase tracking-widest">{card.label}</p>
            <p className="text-3xl font-black text-neutral-800 mt-1">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-3xl shadow-card border border-neutral-100 overflow-hidden">
          <div className="p-8 border-b border-neutral-50 flex items-center justify-between">
            <h3 className="text-lg font-bold text-neutral-800">Próximas Citas del Día</h3>
            <Link to="/agenda" className="text-xs font-bold text-primary-800 hover:underline">Ver Agenda</Link>
          </div>
          <div className="p-8 space-y-6">
            {data.citasRecientes.length === 0 ? (
              <p className="text-neutral-500 text-center py-8">No hay citas para mostrar hoy.</p>
            ) : (
              data.citasRecientes.map((cita) => (
                <div key={cita.id} className="flex items-center gap-4 group">
                  <div className="w-12 h-12 rounded-2xl bg-neutral-100 flex items-center justify-center text-neutral-400 group-hover:bg-primary-100 group-hover:text-primary-800 transition-colors">
                    <ClockIcon className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-neutral-800">{cita.pacienteNombre}</p>
                    <p className="text-xs text-neutral-500 mt-0.5">Médico: {cita.medicoNombre} • {new Date(cita.fecha).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                    cita.estado === 'Pendiente' ? 'bg-amber-100 text-amber-600' : 'bg-neutral-100 text-neutral-500'
                  }`}>
                    {cita.estado}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-indigo-900 rounded-3xl p-8 text-white flex flex-col relative overflow-hidden shadow-2xl">
           <h3 className="text-xl font-bold mb-4">Recordatorios Rápidos</h3>
           <div className="space-y-4 relative z-10">
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                <p className="text-xs font-bold text-indigo-300 uppercase">Validación de CI</p>
                <p className="text-sm leading-relaxed mt-1">Recuerda pedir la cédula física para validar los 14 campos obligatorios.</p>
              </div>
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                <p className="text-xs font-bold text-indigo-300 uppercase">Cobros</p>
                <p className="text-sm leading-relaxed mt-1">Los cobros pendientes se actualizan en tiempo real al finalizar triaje.</p>
              </div>
           </div>
           <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        </div>
      </div>
    </div>
  );
};

export default SecretariaDashboard;
