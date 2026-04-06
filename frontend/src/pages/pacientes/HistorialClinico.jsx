import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { pacienteService } from '@/services/paciente';
import { consultaService } from '@/services/consulta';
import { triajeService } from '@/services/triaje';
import { recetaService } from '@/services/receta';
import { useToast } from '@/contexts/ToastContext';
import Button from '@/components/ui/Button';
import { 
  ClipboardDocumentIcon, 
  HeartIcon, 
  BeakerIcon, 
  ChevronLeftIcon,
  ArchiveBoxIcon,
  CalendarDaysIcon,
  DocumentTextIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';

// Helper to format date safely
const fmtDate = (raw) => {
  if (!raw) return '—';
  const d = new Date(raw);
  if (isNaN(d)) return '—';
  return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
};

const fmtShortDate = (raw) => {
  if (!raw) return '—';
  const d = new Date(raw);
  if (isNaN(d)) return '—';
  return d.toLocaleDateString('es-ES');
};

const HistorialClinico = () => {
  const { id } = useParams();         // pacienteId
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [paciente, setPaciente]   = useState(null);
  const [consultas, setConsultas] = useState([]);
  const [triajes, setTriajes]     = useState([]);
  const [recetas, setRecetas]     = useState([]);
  const [loading, setLoading]     = useState(true);
  const [activeTab, setActiveTab] = useState('SOAP');

  useEffect(() => {
    if (!id) return;
    const fetchHistorial = async () => {
      setLoading(true);
      try {
        // 1. Paciente + Consultas del paciente
        const [p, allConsultas] = await Promise.all([
          pacienteService.getById(id),
          consultaService.getByPaciente(id),
        ]);
        setPaciente(p);

        const consultaList = Array.isArray(allConsultas) ? allConsultas : [];
        setConsultas(consultaList);

        const consultaIds = new Set(consultaList.map(c => c.id));

        // 2. Triajes — el backend no filtra por pacienteId, filtramos del lado frontend
        //    usando los consultaId del paciente.
        if (consultaIds.size > 0) {
          try {
            const allTriajes = await triajeService.getAll();
            const filtered = Array.isArray(allTriajes)
              ? allTriajes.filter(t => consultaIds.has(t.consultaId))
              : [];
            setTriajes(filtered);
          } catch {
            setTriajes([]);
          }

          // 3. Recetas — ligadas a AtencionMedica (que tiene ConsultaId)
          //    Traemos todas y filtramos por atencionMedica.consultaId del paciente
          try {
            const allRecetas = await recetaService.getAll();
            const filteredR = Array.isArray(allRecetas)
              ? allRecetas.filter(r =>
                  r.atencionMedicaId &&
                  r.atencionMedica?.consultaId &&
                  consultaIds.has(r.atencionMedica.consultaId)
                )
              : [];
            setRecetas(filteredR);
          } catch {
            setRecetas([]);
          }
        }
      } catch (err) {
        showToast('error', 'Error al cargar historial clínico');
      } finally {
        setLoading(false);
      }
    };
    fetchHistorial();
  }, [id, showToast]);

  // Nombre del médico desde la entidad anidada
  const getMedicoNombre = (c) => {
    const p = c?.personalMedico?.persona;
    if (!p) return 'Sin asignar';
    return `${p.nombre} ${p.apellido}`;
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-[60vh] space-y-4">
      <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-800 rounded-full animate-spin" />
      <p className="text-sm font-black animate-pulse tracking-[0.3em] text-primary-900 uppercase">Cargando Historia Clínica</p>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in pb-12">

      {/* Top bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-neutral-400 hover:text-primary-800 transition-colors font-bold text-sm"
        >
          <ChevronLeftIcon className="w-5 h-5" /> Regresar
        </button>

        {/* Tabs */}
        <div className="flex bg-neutral-100 p-1 rounded-2xl">
          {['SOAP', 'Triaje', 'Recetas'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === tab
                  ? 'bg-white text-primary-800 shadow-card'
                  : 'text-neutral-500 hover:text-neutral-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <Button variant="ghost" size="sm" icon={CalendarDaysIcon} onClick={() => navigate(`/agenda?pacienteId=${id}`)}>Agendar Cita</Button>
          <Button variant="ghost" size="sm" icon={HeartIcon}        onClick={() => navigate(`/triaje?pacienteId=${id}`)}>Nuevo Triaje</Button>
        </div>
      </div>

      {/* Patient header */}
      <div className="bg-primary-900 rounded-3xl p-10 text-white shadow-2xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 rounded-3xl bg-white/10 flex items-center justify-center font-black text-4xl border border-white/20">
              {paciente?.persona?.nombre?.[0] ?? '?'}
            </div>
            <div>
              <h1 className="text-3xl font-black">
                {paciente?.persona?.nombre} {paciente?.persona?.apellido}
              </h1>
              <p className="text-primary-300 font-bold uppercase tracking-widest text-[10px] mt-2">
                CI: {paciente?.persona?.ci} • {paciente?.persona?.sexo}
              </p>
              <div className="flex gap-4 mt-4 text-xs font-medium text-primary-100/60">
                <span className="bg-white/5 py-1 px-3 rounded-full border border-white/10">Sangre: {paciente?.tipoSangre || '—'}</span>
                {paciente?.persona?.fechaNac && (
                  <span className="bg-white/5 py-1 px-3 rounded-full border border-white/10">
                    Edad: {new Date().getFullYear() - new Date(paciente.persona.fechaNac).getFullYear()} años
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 w-full md:w-auto">
            {[
              { label: 'Consultas', value: consultas.length },
              { label: 'Triajes',   value: triajes.length   },
              { label: 'Recetas',   value: recetas.length   },
            ].map(({ label, value }) => (
              <div key={label} className="p-4 rounded-2xl bg-white/5 border border-white/10 text-center">
                <p className="text-[10px] uppercase font-bold text-primary-400">{label}</p>
                <p className="text-2xl font-black">{value}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary-700/50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">

        {/* Antecedentes sidebar */}
        <div className="bg-white rounded-3xl p-8 shadow-card border border-neutral-100 space-y-8">
          <h3 className="text-sm font-bold text-neutral-800 flex items-center gap-2">
            <ClipboardDocumentIcon className="w-5 h-5 text-primary-800" /> Antecedentes
          </h3>
          <div className="space-y-4">
            {[
              { label: 'Familiares',  val: paciente?.antecedentesFamiliares },
              { label: 'Personales',  val: paciente?.antecedentesPersonales },
              { label: 'Hábitos',     val: paciente?.habitos                },
            ].map(({ label, val }) => (
              <div key={label}>
                <p className="text-[10px] uppercase font-bold text-neutral-400 mb-1">{label}</p>
                <p className="text-xs text-neutral-600 leading-relaxed font-semibold">
                  {val || 'Ninguno/No registrado'}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Timeline panel */}
        <div className="lg:col-span-3 bg-white rounded-3xl p-10 shadow-card border border-neutral-100 min-h-[600px]">

          {/* ───── TAB: SOAP ───── */}
          {activeTab === 'SOAP' && (
            <div className="space-y-10">
              {consultas.length === 0 ? (
                <div className="py-20 text-center text-neutral-400">
                  <ArchiveBoxIcon className="w-16 h-16 mx-auto mb-4 opacity-20" />
                  <p>Aún no hay registros SOAP para este paciente.</p>
                </div>
              ) : consultas.map(c => (
                <div key={c.id} className="relative pl-10 border-l border-neutral-100 pb-10 last:pb-0">
                  <div className="absolute -left-3 top-0 w-6 h-6 rounded-full bg-primary-800 border-4 border-white shadow-xl shadow-primary-200" />

                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                    <div>
                      <p className="text-sm font-bold text-neutral-800 flex items-center gap-2">
                        <ClockIcon className="w-4 h-4 text-neutral-400" />
                        {fmtDate(c.fechaHora)}
                      </p>
                      <p className="text-xs text-neutral-400 font-bold uppercase mt-1">
                        Estado: <span className={c.estado === 'Atendido' ? 'text-emerald-600' : 'text-amber-500'}>{c.estado}</span>
                      </p>
                    </div>
                    <span className="text-[10px] font-bold text-primary-800 border border-primary-200 px-3 py-1 rounded-full uppercase">
                      Dr. {getMedicoNombre(c)}
                    </span>
                  </div>

                  {/* SOAP cuadros — sólo si hay datos */}
                  {(c.subjetivo || c.objetivo || c.analisis || c.plan) ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {[
                        { key: 'subjetivo', label: 'S – Subjetivo',  color: 'bg-indigo-50  border-indigo-100'   },
                        { key: 'objetivo',  label: 'O – Objetivo',   color: 'bg-emerald-50 border-emerald-100'  },
                        { key: 'analisis',  label: 'A – Análisis',   color: 'bg-amber-50   border-amber-100'    },
                        { key: 'plan',      label: 'P – Plan',       color: 'bg-rose-50    border-rose-100'     },
                      ].map(({ key, label, color }) => (
                        <div key={key} className={`p-5 rounded-2xl border ${color}`}>
                          <p className="text-[10px] uppercase font-black text-neutral-500 mb-2 tracking-widest">{label}</p>
                          <p className="text-xs text-neutral-700 leading-relaxed italic line-clamp-4 hover:line-clamp-none transition-all cursor-pointer">
                            "{c[key] || 'Sin información registrada'}"
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-6 rounded-2xl bg-neutral-50 border border-dashed border-neutral-200 text-center text-xs text-neutral-400 font-medium">
                      Esta consulta aún no tiene notas SOAP registradas.
                    </div>
                  )}

                  {/* Derivación */}
                  {c.especialidadDerivacion && (
                    <div className="mt-4 p-4 rounded-xl bg-blue-50 border border-blue-100 text-xs">
                      <span className="font-black text-blue-700 uppercase tracking-wider">Derivación → </span>
                      <span className="text-blue-600 font-semibold">{c.especialidadDerivacion}</span>
                      {c.motivoDerivacion && <span className="text-blue-500"> · {c.motivoDerivacion}</span>}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* ───── TAB: Triaje ───── */}
          {activeTab === 'Triaje' && (
            <div className="space-y-6">
              {triajes.length === 0 ? (
                <div className="py-20 text-center text-neutral-400">
                  <HeartIcon className="w-16 h-16 mx-auto mb-4 opacity-20" />
                  <p>No hay registros de triaje para este paciente.</p>
                </div>
              ) : triajes.map(t => (
                <div key={t.id} className="p-6 rounded-2xl border border-neutral-100 bg-rose-50/20 hover:bg-rose-50/50 transition-colors">
                  <div className="grid grid-cols-2 md:grid-cols-6 gap-6">
                    <div className="col-span-2 md:col-span-1">
                      <p className="text-[10px] uppercase font-bold text-neutral-400">Fecha</p>
                      <p className="text-sm font-bold mt-1 text-primary-900">{fmtShortDate(t.fechaHora)}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-neutral-400">P.A.</p>
                      <p className="text-sm font-black mt-1 text-rose-600">{t.presion || '—'}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-neutral-400">F.C. (ppm)</p>
                      <p className="text-sm font-black mt-1">{t.frecuenciaCardiaca ?? '—'}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-neutral-400">Sat O₂ (%)</p>
                      <p className="text-sm font-black mt-1 text-primary-600">{t.saturacion ? `${t.saturacion}%` : '—'}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-neutral-400">Peso / Talla</p>
                      <p className="text-sm font-black mt-1">{t.peso ? `${t.peso}kg` : '—'} / {t.talla ? `${t.talla}cm` : '—'}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-neutral-400">Temp.</p>
                      <p className="text-sm font-black mt-1">{t.temperatura ? `${t.temperatura}°C` : '—'}</p>
                    </div>
                  </div>
                  {t.observaciones && (
                    <p className="mt-4 text-xs text-neutral-500 italic border-t border-neutral-100 pt-3">
                      {t.observaciones}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* ───── TAB: Recetas ───── */}
          {activeTab === 'Recetas' && (
            <div className="space-y-8">
              {recetas.length === 0 ? (
                <div className="py-20 text-center text-neutral-400">
                  <BeakerIcon className="w-16 h-16 mx-auto mb-4 opacity-20" />
                  <p>No se han emitido recetas médicas para este paciente.</p>
                </div>
              ) : recetas.map(r => (
                <div key={r.id} className="bg-neutral-50 p-8 rounded-[2rem] border border-neutral-100 shadow-sm relative overflow-hidden group hover:border-primary-200 transition-all">
                  <div className="absolute top-0 right-0 p-10 opacity-5 -rotate-12 translate-x-1/4 -translate-y-1/4 group-hover:scale-110 transition-transform pointer-events-none">
                    <DocumentTextIcon className="w-32 h-32" />
                  </div>
                  <div className="relative z-10">
                    <p className="text-xs font-black text-neutral-400 uppercase tracking-widest mb-6 border-b border-neutral-200 pb-4 flex justify-between">
                      <span>Receta #{r.id} · {fmtShortDate(r.fechaEmision)}</span>
                      <span>
                        Dr. {r.atencionMedica?.personalMedico?.persona
                          ? `${r.atencionMedica.personalMedico.persona.nombre} ${r.atencionMedica.personalMedico.persona.apellido}`
                          : '—'}
                      </span>
                    </p>

                    {r.detallesReceta?.length > 0 ? (
                      <div className="space-y-4">
                        {r.detallesReceta.map(d => (
                          <div key={d.id} className="flex justify-between items-center text-sm border-b border-neutral-100 pb-3 last:border-0">
                            <div>
                              <p className="font-black text-neutral-800">{d.medicamento?.nombre ?? `Medicamento #${d.medicamentoId}`}</p>
                              <p className="text-[10px] text-neutral-500 font-bold italic">{d.dosis} · {d.duracion}</p>
                            </div>
                            <span className="text-primary-800 font-black text-xs">×{d.cantidadRecetada}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-neutral-400 italic">Sin detalle de medicamentos registrado.</p>
                    )}

                    {r.indicacionesGenerales && (
                      <div className="mt-6 pt-5 border-t border-dashed border-neutral-200">
                        <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest mb-2">Indicaciones</p>
                        <p className="text-sm font-medium text-neutral-600 leading-relaxed italic">"{r.indicacionesGenerales}"</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default HistorialClinico;
