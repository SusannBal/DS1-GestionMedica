import React, { useState, useEffect, useMemo } from 'react';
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

// ─── Mini-Calendario ───────────────────────────────────────────────
const MiniCalendar = ({ selectedDate, onSelectDate, citasDates = [] }) => {
  const [calMonth, setCalMonth] = useState(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1));

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const year  = calMonth.getFullYear();
  const month = calMonth.getMonth();

  // Primer día de la semana del mes (0=Dom)
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth     = new Date(year, month + 1, 0).getDate();

  // Arreglo de 42 celdas (6 semanas)
  const cells = useMemo(() => {
    const arr = [];
    for (let i = 0; i < firstDayOfMonth; i++) arr.push(null);
    for (let d = 1; d <= daysInMonth; d++) arr.push(new Date(year, month, d));
    while (arr.length % 7 !== 0) arr.push(null);
    return arr;
  }, [year, month, firstDayOfMonth, daysInMonth]);

  const citaSet = useMemo(() => new Set(citasDates), [citasDates]);

  const changeMonth = (delta) => {
    setCalMonth(new Date(year, month + delta, 1));
  };

  // Si cambia selectedDate desde afuera, sincronizar el mes visible
  useEffect(() => {
    setCalMonth(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1));
  }, [selectedDate.getMonth(), selectedDate.getFullYear()]);

  const isSameDay = (a, b) =>
    a && b && a.getDate() === b.getDate() && a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear();

  const DAYS = ['Do', 'Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá'];
  const MONTHS = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];

  return (
    <div className="bg-white rounded-2xl shadow-card border border-neutral-100 overflow-hidden select-none">
      {/* Cabecera del mes */}
      <div className="bg-primary-900 px-4 py-4 flex items-center justify-between">
        <button
          onClick={() => changeMonth(-1)}
          className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
        >
          <ChevronLeftIcon className="w-4 h-4" />
        </button>
        <div className="text-center">
          <p className="text-white font-black text-sm">{MONTHS[month]}</p>
          <p className="text-primary-300 text-[10px] font-bold tracking-widest uppercase">{year}</p>
        </div>
        <button
          onClick={() => changeMonth(1)}
          className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
        >
          <ChevronRightIcon className="w-4 h-4" />
        </button>
      </div>

      {/* Días de la semana */}
      <div className="grid grid-cols-7 border-b border-neutral-100">
        {DAYS.map(d => (
          <div key={d} className="py-2 text-center text-[10px] font-black text-neutral-400 uppercase tracking-widest">
            {d}
          </div>
        ))}
      </div>

      {/* Grid de días */}
      <div className="grid grid-cols-7 gap-0 p-2">
        {cells.map((date, idx) => {
          if (!date) return <div key={`empty-${idx}`} />;

          const isSelected = isSameDay(date, selectedDate);
          const isToday    = isSameDay(date, today);
          const hasCitas   = citaSet.has(date.toISOString().split('T')[0]);

          return (
            <button
              key={idx}
              onClick={() => onSelectDate(new Date(date))}
              className={`
                relative h-9 w-full rounded-xl text-xs font-bold transition-all flex items-center justify-center
                ${isSelected
                  ? 'bg-primary-800 text-white shadow-md shadow-primary-200'
                  : isToday
                    ? 'bg-primary-100 text-primary-900 font-black'
                    : 'text-neutral-600 hover:bg-neutral-100'
                }
              `}
            >
              {date.getDate()}
              {/* Punto indicador de citas */}
              {hasCitas && !isSelected && (
                <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary-500" />
              )}
              {hasCitas && isSelected && (
                <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-white/70" />
              )}
            </button>
          );
        })}
      </div>

      {/* Botón Hoy */}
      <div className="px-4 pb-4">
        <button
          onClick={() => onSelectDate(new Date())}
          className="w-full py-2 rounded-xl text-xs font-black text-primary-800 border border-primary-200 bg-primary-50 hover:bg-primary-100 transition-colors uppercase tracking-widest"
        >
          Hoy
        </button>
      </div>
    </div>
  );
};

// ─── Componente principal ───────────────────────────────────────────
const AgendaCitas = () => {
  const navigate = useNavigate();
  const { rol, ROLES, user } = useAuth();
  const { showToast } = useToast();
  const [viewDate, setViewDate] = useState(new Date());
  const [citas, setCitas] = useState([]);
  const [todasCitas, setTodasCitas] = useState([]); // Para marcar días con citas en el calendario
  const [loading, setLoading] = useState(false);
  const [showWhatsApp, setShowWhatsApp] = useState(false);
  const [searchParams] = useSearchParams();
  const [showNuevaCita, setShowNuevaCita] = useState(false);

  useEffect(() => {
    const pacienteId = searchParams.get('pacienteId');
    if (pacienteId) setShowNuevaCita(true);
  }, [searchParams]);

  // Carga todas las citas del mes para marcar el calendario
  const fetchCitasMes = async () => {
    try {
      const data = rol === ROLES.MEDICO && user?.medicoId
        ? await agendaService.getByMedico(user.medicoId, {})
        : await agendaService.getAll({});
      setTodasCitas(data);
    } catch (_) { /* silencioso */ }
  };

  const fetchCitas = async () => {
    if (rol === ROLES.MEDICO && !user?.medicoId) {
      return setCitas([]);
    }
    setLoading(true);
    try {
      const dateStr = viewDate.toISOString().split('T')[0];
      const params  = { fecha: dateStr };
      const data = rol === ROLES.MEDICO
        ? await agendaService.getByMedico(user?.medicoId, params)
        : await agendaService.getAll(params);
      setCitas(data);
    } catch (err) {
      showToast('error', 'Error al cargar la agenda');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCitas(); }, [viewDate, rol, user?.medicoId]);
  useEffect(() => { fetchCitasMes(); }, [rol, user?.medicoId]);

  // Fechas únicas con citas (para puntos del calendario)
  const citasDates = useMemo(() =>
    [...new Set(todasCitas.map(c => {
      const d = new Date(c.fechaHora || c.fecha);
      return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    }))]
  , [todasCitas]);

  const changeDay = (days) => {
    const newDate = new Date(viewDate);
    newDate.setDate(viewDate.getDate() + days);
    setViewDate(newDate);
  };

  const getStatusBadge = (estado) => {
    const colors = {
      'Pendiente':    'bg-amber-100 text-amber-800 border-amber-200',
      'En atención':  'bg-blue-100 text-blue-800 border-blue-200',
      'Atendido':     'bg-emerald-100 text-emerald-800 border-emerald-200',
      'Cancelada':    'bg-red-100 text-red-800 border-red-200',
      'Ausente':      'bg-neutral-100 text-neutral-800 border-neutral-200',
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
      delete payload.paciente;
      delete payload.medico;
      delete payload.personalMedico;
      delete payload.usuario;

      await agendaService.update(id, payload);
      showToast('success', `Cita actualizada a ${newStatus}`);
      fetchCitas();
      fetchCitasMes();
    } catch (err) {
      showToast('error', 'Error al actualizar estado: ' + (err.response?.data || err.message));
    }
  };

  const isToday = viewDate.toDateString() === new Date().toDateString();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-2xl font-black text-neutral-800 flex items-center gap-3">
          <CalendarDaysIcon className="w-8 h-8 text-primary-800" />
          Agenda de Citas
        </h1>
        <div className="flex gap-3">
          {(rol === ROLES.RECEPCIONISTA || rol === ROLES.DIRECTOR || rol === ROLES.ENCARGADO) && (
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

      {/* Layout: Calendario + Lista */}
      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6 items-start">

        {/* ── MINI CALENDARIO ── */}
        <div className="space-y-4">
          <MiniCalendar
            selectedDate={viewDate}
            onSelectDate={setViewDate}
            citasDates={citasDates}
          />

          {/* Leyenda de estados */}
          <div className="bg-white rounded-2xl border border-neutral-100 shadow-card p-5 space-y-3">
            <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest">Leyenda</p>
            {[
              { label: 'Pendiente',   cls: 'bg-amber-400' },
              { label: 'En atención', cls: 'bg-blue-500' },
              { label: 'Atendido',    cls: 'bg-emerald-500' },
              { label: 'Cancelada',   cls: 'bg-red-400' },
            ].map(({ label, cls }) => (
              <div key={label} className="flex items-center gap-3">
                <span className={`w-2.5 h-2.5 rounded-full ${cls}`} />
                <span className="text-xs font-semibold text-neutral-600">{label}</span>
              </div>
            ))}
          </div>

          {/* Stat del día */}
          <div className="bg-primary-900 rounded-2xl p-5 text-white">
            <p className="text-[10px] font-black text-primary-300 uppercase tracking-widest mb-1">Citas hoy</p>
            <p className="text-4xl font-black">{citas.length}</p>
            <p className="text-xs text-primary-200/70 font-medium mt-1 capitalize">
              {viewDate.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}
            </p>
          </div>
        </div>

        {/* ── PANEL DE CITAS ── */}
        <div className="bg-white rounded-2xl shadow-card border border-neutral-100 overflow-hidden">
          {/* Barra de navegación de día */}
          <div className="p-5 border-b border-neutral-100 flex items-center justify-between bg-neutral-50/50">
            <div className="flex items-center gap-3">
              <button
                onClick={() => changeDay(-1)}
                className="w-9 h-9 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 flex items-center justify-center transition-colors text-neutral-600"
              >
                <ChevronLeftIcon className="w-4 h-4" />
              </button>
              <div className="text-center min-w-[220px]">
                <h2 className="text-base font-black text-neutral-800 capitalize">
                  {viewDate.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                </h2>
                {isToday && (
                  <span className="text-[10px] font-black text-primary-700 bg-primary-100 px-2 py-0.5 rounded-full uppercase tracking-widest">
                    Hoy
                  </span>
                )}
              </div>
              <button
                onClick={() => changeDay(1)}
                className="w-9 h-9 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 flex items-center justify-center transition-colors text-neutral-600"
              >
                <ChevronRightIcon className="w-4 h-4" />
              </button>
            </div>
            <span className="text-xs text-neutral-400 font-bold uppercase tracking-widest">
              {citas.length} cita{citas.length !== 1 ? 's' : ''}
            </span>
          </div>

          {/* Lista de citas */}
          <div className="divide-y divide-neutral-50 max-h-[calc(100vh-280px)] overflow-y-auto">
            {loading ? (
              <div className="p-12 text-center">
                <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-800 rounded-full animate-spin mx-auto mb-3" />
                <p className="text-neutral-400 text-sm font-medium">Cargando citas...</p>
              </div>
            ) : citas.length > 0 ? (
              citas.map((cita) => (
                <div key={cita.id} className="p-5 flex flex-col md:flex-row md:items-center gap-5 hover:bg-neutral-50/80 transition-colors group">
                  {/* Hora */}
                  <div className="flex items-center gap-2 w-24 shrink-0">
                    <div className="w-8 h-8 rounded-xl bg-primary-100 flex items-center justify-center">
                      <ClockIcon className="w-4 h-4 text-primary-700" />
                    </div>
                    <span className="text-sm font-black text-neutral-800">
                      {new Date(cita.fechaHora || cita.fecha).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  {/* Paciente */}
                  <div className="flex-1 flex flex-col md:flex-row md:items-center gap-4">
                    <div className="flex items-center gap-3 min-w-[240px]">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-600 to-primary-900 text-white flex items-center justify-center font-black text-sm shadow-md">
                        {cita.paciente?.persona?.nombre?.[0]}{cita.paciente?.persona?.apellido?.[0]}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-neutral-800">
                          {cita.paciente?.persona?.nombre} {cita.paciente?.persona?.apellido}
                        </p>
                        <p className="text-xs text-neutral-400 flex items-center gap-1 mt-0.5">
                          <UserIcon className="w-3 h-3" />
                          Dr. {cita.personalMedico?.persona?.apellido || 'Sin asignar'}
                        </p>
                      </div>
                    </div>

                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold border uppercase tracking-wider w-fit ${getStatusBadge(cita.estado)}`}>
                      {cita.estado}
                    </span>
                  </div>

                  {/* Acciones */}
                  <div className="flex items-center gap-2 justify-end shrink-0">
                    {cita.estado === 'Pendiente' && (
                      <>
                        <Button
                          variant="ghost" size="sm"
                          className="text-amber-600 hover:bg-amber-50"
                          icon={HeartIcon}
                          onClick={() => navigate(`/triaje?pacienteId=${cita.pacienteId}&consultaId=${cita.id}&nombre=${cita.paciente?.persona?.nombre}+${cita.paciente?.persona?.apellido}`)}
                        >
                          Triaje
                        </Button>
                        <Button
                          variant="ghost" size="sm"
                          className="text-emerald-600 hover:bg-emerald-50"
                          icon={CheckCircleIcon}
                          onClick={() => handleUpdateStatus(cita.id, 'En atención', cita)}
                        >
                          Atender
                        </Button>
                        <Button
                          variant="ghost" size="sm"
                          className="text-red-500 hover:bg-red-50"
                          icon={XCircleIcon}
                          onClick={() => handleUpdateStatus(cita.id, 'Cancelada', cita)}
                        >
                          Cancelar
                        </Button>
                      </>
                    )}
                    {cita.estado === 'En atención' && (rol === ROLES.MEDICO || rol === ROLES.DIRECTOR) && (
                      <Button
                        variant="primary" size="sm"
                        onClick={() => navigate(`/consulta/nueva?id=${cita.id}&pacienteId=${cita.pacienteId}`)}
                      >
                        Iniciar Consulta
                      </Button>
                    )}
                    {cita.estado === 'Atendido' && (rol === ROLES.RECEPCIONISTA || rol === ROLES.DIRECTOR) && (
                      <Button
                        variant="success" size="sm"
                        icon={CreditCardIcon}
                        onClick={() => navigate(`/facturacion/nueva?consultaId=${cita.id}`)}
                      >
                        Cobrar
                      </Button>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="py-20 text-center">
                <CalendarDaysIcon className="w-16 h-16 text-neutral-200 mx-auto mb-4" />
                <p className="text-neutral-400 font-semibold">Sin citas para este día</p>
                <p className="text-neutral-300 text-sm mt-1">Selecciona otra fecha o agenda una nueva cita</p>
                <button
                  onClick={() => setShowNuevaCita(true)}
                  className="mt-6 px-5 py-2.5 rounded-xl bg-primary-50 text-primary-800 text-xs font-black uppercase tracking-widest hover:bg-primary-100 transition-colors border border-primary-200"
                >
                  + Nueva Cita
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modales */}
      {showWhatsApp && (
        <PanelWhatsApp onClose={() => setShowWhatsApp(false)} />
      )}

      {showNuevaCita && (
        <AgendaNuevaCita
          onClose={() => setShowNuevaCita(false)}
          onSuccess={() => {
            setShowNuevaCita(false);
            fetchCitas();
            fetchCitasMes();
          }}
        />
      )}
    </div>
  );
};

export default AgendaCitas;
