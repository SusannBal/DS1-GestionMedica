import React, { useState, useEffect } from 'react';
import { agendaService } from '@/services/agenda';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/contexts/ToastContext';
import Button from '@/components/ui/Button';
import { 
  CalendarDaysIcon, 
  ChevronLeftIcon, 
  ChevronRightIcon, 
  PlusIcon,
  ClockIcon,
  UserIcon,
  CheckCircleIcon,
  XCircleIcon,
  ChatBubbleLeftRightIcon,
  HeartIcon,
  CreditCardIcon
} from '@heroicons/react/24/outline';
import { useNavigate, useSearchParams } from 'react-router-dom';
import PanelWhatsApp from './PanelWhatsApp';
import AgendaNuevaCita from './AgendaNuevaCita';

const AgendaCitas = () => {
  const navigate = useNavigate();
  const { rol, ROLES, user } = useAuth();
  const { showToast } = useToast();
  const [viewDate, setViewDate] = useState(new Date());
  const [citas, setCitas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showWhatsApp, setShowWhatsApp] = useState(false);
  const [searchParams] = useSearchParams();
  const [showNuevaCita, setShowNuevaCita] = useState(false);

  useEffect(() => {
    const pacienteId = searchParams.get('pacienteId');
    if (pacienteId) {
      setShowNuevaCita(true);
    }
  }, [searchParams]);

  const fetchCitas = async () => {
    if (rol === ROLES.MEDICO && !user?.medicoId) {
       return setCitas([]); // Evitar error 404/400 si el perfil no está vinculado
    }
    
    setLoading(true);
    try {
      const dateStr = viewDate.toISOString().split('T')[0];
      const params = { fecha: dateStr };
      
      // If Doctor, only their appointments
      let data;
      if (rol === ROLES.MEDICO) {
        data = await agendaService.getByMedico(user?.medicoId, params);
      } else {
        data = await agendaService.getAll(params);
      }
      setCitas(data);
    } catch (err) {
      showToast('error', 'Error al cargar la agenda');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCitas();
  }, [viewDate, rol, user?.medicoId]);

  const changeDay = (days) => {
    const newDate = new Date(viewDate);
    newDate.setDate(viewDate.getDate() + days);
    setViewDate(newDate);
  };

  const getStatusBadge = (estado) => {
    const colors = {
      'Pendiente': 'bg-amber-100 text-amber-800 border-amber-200',
      'En atención': 'bg-blue-100 text-blue-800 border-blue-200',
      'Atendido': 'bg-emerald-100 text-emerald-800 border-emerald-200',
      'Cancelada': 'bg-red-100 text-red-800 border-red-200',
      'Ausente': 'bg-neutral-100 text-neutral-800 border-neutral-200',
    };
    return colors[estado] || 'bg-neutral-100 text-neutral-800';
  };

  const handleUpdateStatus = async (id, newStatus, currentCita = {}) => {
    try {
      const payload = {
        ...currentCita,
        estado: newStatus,
        fechaHora: currentCita.fecha || newStatus === 'Atendido' ? new Date().toISOString() : viewDate.toISOString()
      };
      // Clean up navigation properties to avoid circular refs or backend errors
      delete payload.paciente;
      delete payload.medico;
      delete payload.personalMedico;
      delete payload.usuario;

      await agendaService.update(id, payload);
      showToast('success', `Cita actualizada a ${newStatus}`);
      fetchCitas();
    } catch (err) {
      showToast('error', 'Error al actualizar estado: ' + (err.response?.data || err.message));
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-2xl font-black text-neutral-800 flex items-center gap-3">
          <CalendarDaysIcon className="w-8 h-8 text-primary-800" />
          Agenda de Citas
        </h1>
        <div className="flex gap-3">
          {rol === ROLES.RECEPCIONISTA && (
            <Button 
              variant="warning" 
              icon={ChatBubbleLeftRightIcon} 
              onClick={() => setShowWhatsApp(true)}
            >
              Panel WhatsApp
            </Button>
          )}
          <Button variant="primary" icon={PlusIcon} onClick={() => setShowNuevaCita(true)}>
            Nueva Cita
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-card border border-neutral-100 overflow-hidden">
        {/* Calendar Header */}
        <div className="p-6 border-b border-neutral-100 flex items-center justify-between bg-neutral-50/50">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" className="!p-1.5" onClick={() => changeDay(-1)}>
              <ChevronLeftIcon className="w-5 h-5" />
            </Button>
            <div className="text-center min-w-[200px]">
              <h2 className="text-lg font-bold text-neutral-800 capitalize">
                {viewDate.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}
              </h2>
              <p className="text-xs text-neutral-400 font-bold uppercase tracking-widest mt-0.5">Vista Diaria</p>
            </div>
            <Button variant="ghost" size="sm" className="!p-1.5" onClick={() => changeDay(1)}>
              <ChevronRightIcon className="w-5 h-5" />
            </Button>
          </div>
          <Button variant="outline" size="sm" onClick={() => setViewDate(new Date())}>Hoy</Button>
        </div>

        {/* Citas List */}
        <div className="divide-y divide-neutral-50">
          {loading ? (
            <div className="p-12 text-center text-neutral-400">Cargando agenda...</div>
          ) : citas.length > 0 ? citas.map((cita) => (
            <div key={cita.id} className="p-6 flex flex-col md:flex-row md:items-center gap-6 hover:bg-neutral-50 transition-colors">
              <div className="flex items-center gap-3 md:w-32 shrink-0">
                <ClockIcon className="w-5 h-5 text-primary-600" />
                <span className="text-sm font-black text-neutral-800">
                  {new Date(cita.fecha).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              
              <div className="flex-1 flex flex-col md:flex-row md:items-center gap-4">
                <div className="flex items-center gap-3 min-w-[250px]">
                  <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-800 flex items-center justify-center font-bold text-sm">
                    {cita.paciente?.persona?.nombre?.[0]}{cita.paciente?.persona?.apellido?.[0]}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-neutral-800">{cita.paciente?.persona?.nombre} {cita.paciente?.persona?.apellido}</p>
                    <p className="text-xs text-neutral-400 flex items-center gap-1">
                      <UserIcon className="w-3 h-3" /> Dr. {cita.personalMedico?.persona?.apellido || 'Asignado'}
                    </p>
                  </div>
                </div>

                <div className={`px-3 py-1 rounded-full text-[10px] font-bold border uppercase tracking-wider ${getStatusBadge(cita.estado)}`}>
                  {cita.estado}
                </div>
              </div>

              <div className="flex items-center gap-2 justify-end">
                {cita.estado === 'Pendiente' && (
                  <>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-amber-600 hover:bg-amber-50" 
                      icon={HeartIcon}
                      onClick={() => navigate(`/triaje?pacienteId=${cita.pacienteId}&consultaId=${cita.id}&nombre=${cita.paciente?.persona?.nombre}+${cita.paciente?.persona?.apellido}`)}
                    >
                      Triaje
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-success hover:bg-success/10" 
                      icon={CheckCircleIcon}
                      onClick={() => handleUpdateStatus(cita.id, 'En atención', cita)}
                    >
                      Atender
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-danger hover:bg-danger/10" 
                      icon={XCircleIcon}
                      onClick={() => handleUpdateStatus(cita.id, 'Cancelada', cita)}
                    >
                      Cancelar
                    </Button>
                  </>
                )}
                {cita.estado === 'En atención' && (rol === ROLES.MEDICO || rol === ROLES.DIRECTOR) && (
                  <Button variant="primary" size="sm" onClick={() => navigate(`/consulta/nueva?id=${cita.id}&pacienteId=${cita.pacienteId}`)}>
                    Iniciar Consulta
                  </Button>
                )}
                {cita.estado === 'Atendido' && (rol === ROLES.RECEPCIONISTA || rol === ROLES.DIRECTOR) && (
                  <Button variant="success" size="sm" icon={CreditCardIcon} onClick={() => navigate(`/facturacion/nueva?consultaId=${cita.id}`)}>
                    Cobrar
                  </Button>
                )}
              </div>
            </div>
          )) : (
            <div className="p-12 text-center">
              <CalendarDaysIcon className="w-12 h-12 text-neutral-200 mx-auto mb-4" />
              <p className="text-neutral-400 font-medium">No hay citas programadas para este día</p>
            </div>
          )}
        </div>
      </div>

      {showWhatsApp && (
        <PanelWhatsApp onClose={() => setShowWhatsApp(false)} />
      )}

      {showNuevaCita && (
        <AgendaNuevaCita 
          onClose={() => setShowNuevaCita(false)} 
          onSuccess={() => {
            setShowNuevaCita(false);
            fetchCitas();
          }} 
        />
      )}
    </div>
  );
};

export default AgendaCitas;
