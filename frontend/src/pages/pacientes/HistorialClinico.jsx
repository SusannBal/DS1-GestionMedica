import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { pacienteService } from '@/services/paciente';
import { consultaService } from '@/services/consulta';
import { triajeService } from '@/services/triaje';
import { useToast } from '@/contexts/ToastContext';
import { exportToExcel, exportToPDF } from '@/utils/exportUtils';
import { 
  ClipboardDocumentIcon, 
  HeartIcon, 
  BeakerIcon, 
  ChevronLeftIcon,
  ClockIcon,
  ArchiveBoxIcon,
  CalendarDaysIcon,
  PlusIcon
} from '@heroicons/react/24/outline';

const HistorialClinico = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  
  const [paciente, setPaciente] = useState(null);
  const [consultas, setConsultas] = useState([]);
  const [triajes, setTriajes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('SOAP');

  const handleExportData = (type) => {
    const fileName = `Historial_${paciente?.persona?.nombre}_${paciente?.persona?.apellido}`;
    if (activeTab === 'SOAP') {
      const headers = ['Fecha', 'Médico', 'Subjetivo', 'Objetivo', 'Análisis', 'Plan'];
      const data = consultas.map(c => [
        new Date(c.fecha).toLocaleDateString(),
        c.medicoNombre || 'Atención Externa',
        c.subjetivo, c.objetivo, c.analisis, c.plan
      ]);
      if (type === 'PDF') exportToPDF(`Historial SOAP - ${paciente?.persona?.nombre}`, headers, data, fileName);
      else exportToExcel(consultas, fileName);
    } else {
      const headers = ['Fecha', 'P.A.', 'Pulso', 'Sat%', 'Peso (kg)', 'Talla (cm)'];
      const data = triajes.map(t => [
        new Date(t.fecha).toLocaleDateString(),
        t.presionArterial, t.pulso, t.saturacion, t.peso, t.talla
      ]);
      if (type === 'PDF') exportToPDF(`Evolución Triaje - ${paciente?.persona?.nombre}`, headers, data, fileName);
      else exportToExcel(triajes, fileName);
    }
    showToast('success', `Exportación ${type} completada.`);
  };

  useEffect(() => {
    const fetchHistorial = async () => {
      setLoading(true);
      try {
        const [p, c, t] = await Promise.all([
          pacienteService.getById(id),
          consultaService.getByPaciente(id),
          triajeService.getByPaciente(id)
        ]);
        setPaciente(p);
        setConsultas(c);
        setTriajes(t);
      } catch (err) {
        showToast('error', 'Error al cargar historial clínico');
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchHistorial();
  }, [id, showToast]);

  if (loading) return <div className="p-12 text-center animate-pulse">Cargando Historia Clínica...</div>;

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in pb-12">
      <div className="flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-neutral-400 hover:text-primary-800 transition-colors font-bold text-sm">
          <ChevronLeftIcon className="w-5 h-5" /> Regresar
        </button>
        <div className="flex bg-neutral-100 p-1 rounded-2xl">
          {['SOAP', 'Triaje', 'Recetas'].map(tab => (
            <button 
              key={tab} 
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === tab ? 'bg-white text-primary-800 shadow-card' : 'text-neutral-500 hover:text-neutral-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" icon={CalendarDaysIcon} onClick={() => navigate(`/agenda?pacienteId=${id}`)}>Agendar Cita</Button>
          <Button variant="ghost" size="sm" icon={HeartIcon} onClick={() => navigate(`/triaje?pacienteId=${id}`)}>Nuevo Triaje</Button>
          <Button variant="outline" size="sm" onClick={() => handleExportData('Excel')}>Excel</Button>
          <Button variant="primary" size="sm" onClick={() => handleExportData('PDF')}>PDF</Button>
        </div>
      </div>

      {/* Patient Header */}
      <div className="bg-primary-900 rounded-3xl p-10 text-white shadow-2xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
           <div className="flex items-center gap-6">
              <div className="w-24 h-24 rounded-3xl bg-white/10 flex items-center justify-center font-black text-4xl border border-white/20">
                {paciente?.persona?.nombre?.[0]}
              </div>
              <div>
                <h1 className="text-3xl font-black">{paciente?.persona?.nombre} {paciente?.persona?.apellido}</h1>
                <p className="text-primary-300 font-bold uppercase tracking-widest text-[10px] mt-2">CI: {paciente?.persona?.ci} • {paciente?.persona?.sexo}</p>
                <div className="flex gap-4 mt-4 text-xs font-medium text-primary-100/60">
                   <span className="bg-white/5 py-1 px-3 rounded-full border border-white/10">Sangre: {paciente?.tipoSangre}</span>
                   <span className="bg-white/5 py-1 px-3 rounded-full border border-white/10">Edad: {new Date().getFullYear() - new Date(paciente?.persona?.fechaNac).getFullYear()} años</span>
                </div>
              </div>
           </div>
           <div className="grid grid-cols-2 gap-4 w-full md:w-auto">
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-center">
                <p className="text-[10px] uppercase font-bold text-primary-400">Consultas</p>
                <p className="text-2xl font-black">{consultas.length}</p>
              </div>
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-center">
                <p className="text-[10px] uppercase font-bold text-primary-400">Triajes</p>
                <p className="text-2xl font-black">{triajes.length}</p>
              </div>
           </div>
        </div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary-700/50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
         {/* Medical Summary Sidebar */}
         <div className="bg-white rounded-3xl p-8 shadow-card border border-neutral-100 space-y-8">
            <h3 className="text-sm font-bold text-neutral-800 flex items-center gap-2">
              <ClipboardDocumentIcon className="w-5 h-5 text-primary-800" /> Antecedentes
            </h3>
            <div className="space-y-4">
               <div>
                  <p className="text-[10px] uppercase font-bold text-neutral-400 mb-1">Familiares</p>
                  <p className="text-xs text-neutral-600 leading-relaxed font-semibold">{paciente?.antecedentesFamiliares || 'Ninguno/No registrado'}</p>
               </div>
               <div>
                  <p className="text-[10px] uppercase font-bold text-neutral-400 mb-1">Personales</p>
                  <p className="text-xs text-neutral-600 leading-relaxed font-semibold">{paciente?.antecedentesPersonales || 'Ninguno/No registrado'}</p>
               </div>
               <div>
                  <p className="text-[10px] uppercase font-bold text-neutral-400 mb-1">Hábitos</p>
                  <p className="text-xs text-neutral-600 leading-relaxed font-semibold">{paciente?.habitos || 'No registrados.'}</p>
               </div>
            </div>
         </div>

         {/* History Timeline */}
         <div className="lg:col-span-3 bg-white rounded-3xl p-10 shadow-card border border-neutral-100 min-h-[600px]">
            {activeTab === 'SOAP' && (
              <div className="space-y-10">
                 {consultas.length === 0 ? (
                    <div className="py-20 text-center text-neutral-400">
                      <ArchiveBoxIcon className="w-16 h-16 mx-auto mb-4 opacity-20" />
                      <p>Aún no hay registros SOAP para este paciente.</p>
                    </div>
                 ) : consultas.map((c, i) => (
                    <div key={c.id} className="relative pl-10 border-l border-neutral-100 pb-10 last:pb-0">
                       <div className="absolute -left-3 top-0 w-6 h-6 rounded-full bg-primary-800 border-4 border-white shadow-xl shadow-primary-200"></div>
                       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                          <div>
                            <p className="text-sm font-bold text-neutral-800">{new Date(c.fecha).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                            <p className="text-xs text-neutral-400 font-bold uppercase mt-1">Especialidad: {c.especialidadNombre || 'Medicina General'}</p>
                          </div>
                          <span className="text-[10px] font-bold text-primary-800 border border-primary-200 px-3 py-1 rounded-full uppercase">Dr. {c.medicoNombre || 'Atención Externa'}</span>
                       </div>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {['subjetivo', 'objetivo', 'analisis', 'plan'].map(key => (
                            <div key={key} className="p-5 rounded-2xl bg-neutral-50 border border-neutral-100">
                               <p className="text-[10px] uppercase font-black text-neutral-400 mb-2 tracking-widest">{key[0].toUpperCase()}</p>
                               <p className="text-xs text-neutral-600 leading-relaxed italic line-clamp-4 hover:line-clamp-none transition-all cursor-pointer">"{c[key]}"</p>
                            </div>
                          ))}
                       </div>
                    </div>
                 ))}
              </div>
            )}

            {activeTab === 'Triaje' && (
               <div className="space-y-6">
                  {triajes.map(t => (
                    <div key={t.id} className="p-6 rounded-2xl border border-neutral-100 bg-rose-50/20 hover:bg-rose-50/50 transition-colors grid grid-cols-2 md:grid-cols-5 gap-6">
                       <div className="col-span-2 md:col-span-1">
                          <p className="text-[10px] uppercase font-bold text-neutral-400">Fecha</p>
                          <p className="text-sm font-bold mt-1 text-primary-900">{new Date(t.fecha).toLocaleDateString()}</p>
                       </div>
                       <div>
                          <p className="text-[10px] uppercase font-bold text-neutral-400">P.A. (mmHg)</p>
                          <p className="text-sm font-black mt-1 text-rose-600">{t.presionArterial || '--'}</p>
                       </div>
                       <div>
                          <p className="text-[10px] uppercase font-bold text-neutral-400">Pulso (ppm)</p>
                          <p className="text-sm font-black mt-1">{t.pulso || '--'}</p>
                       </div>
                       <div>
                          <p className="text-[10px] uppercase font-bold text-neutral-400">Sat (%)</p>
                          <p className="text-sm font-black mt-1 text-primary-600">{t.saturacion || '--'}%</p>
                       </div>
                       <div>
                          <p className="text-[10px] uppercase font-bold text-neutral-400">Peso/Talla</p>
                          <p className="text-sm font-black mt-1">{t.peso}kg / {t.talla}cm</p>
                       </div>
                    </div>
                  ))}
               </div>
            )}

            {activeTab === 'Recetas' && (
               <div className="space-y-8">
                  {consultas.filter(c => c.recetas?.length > 0).length === 0 ? (
                    <div className="py-20 text-center text-neutral-400">
                      <BeakerIcon className="w-16 h-16 mx-auto mb-4 opacity-20" />
                      <p>No se han emitido recetas médicas para este paciente.</p>
                    </div>
                  ) : consultas.filter(c => c.recetas?.length > 0).map(c => (
                    <div key={c.id} className="space-y-4">
                       <div className="flex items-center gap-3 mb-4">
                          <span className="px-3 py-1 bg-primary-100 text-primary-800 rounded-lg text-[10px] font-black uppercase">Consulta: {new Date(c.fecha).toLocaleDateString()}</span>
                          <div className="h-px flex-1 bg-neutral-100" />
                       </div>
                       {c.recetas.map(r => (
                         <div key={r.id} className="bg-neutral-50 p-8 rounded-[2rem] border border-neutral-100 shadow-sm relative overflow-hidden group hover:border-primary-200 transition-all">
                            <div className="absolute top-0 right-0 p-10 opacity-5 -rotate-12 translate-x-1/4 -translate-y-1/4 group-hover:scale-110 transition-transform">
                               <BeakerIcon className="w-32 h-32" />
                            </div>
                            <div className="relative z-10">
                               <p className="text-xs font-black text-neutral-400 uppercase tracking-widest mb-6 border-b border-neutral-200 pb-4 flex justify-between">
                                  <span>Receta Digital #{r.id}</span>
                                  <span>Dr. {c.medicoNombre}</span>
                                </p>
                                <div className="space-y-4">
                                   {r.detallesReceta?.map(d => (
                                     <div key={d.id} className="flex justify-between items-center text-sm">
                                        <div>
                                          <p className="font-black text-neutral-800">{d.medicamento?.nombre}</p>
                                          <p className="text-[10px] text-neutral-500 font-bold italic">{d.dosis} - {d.duracion}</p>
                                        </div>
                                        <span className="text-primary-800 font-black">Cant: {d.cantidadRecetada}</span>
                                     </div>
                                   ))}
                                </div>
                                <div className="mt-8 pt-6 border-t border-dashed border-neutral-200">
                                   <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest mb-2">Indicaciones</p>
                                   <p className="text-sm font-medium text-neutral-600 leading-relaxed italic">"{r.indicacionesGenerales}"</p>
                                </div>
                            </div>
                         </div>
                       ))}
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
