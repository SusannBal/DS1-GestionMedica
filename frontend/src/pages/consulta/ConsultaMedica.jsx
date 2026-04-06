import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { consultaService } from '@/services/consulta';
import { triajeService } from '@/services/triaje';
import { especialidadService } from '@/services/especialidad';
import { personalMedicoService } from '@/services/personalMedico';
import { medicamentoService } from '@/services/medicamento';
import { recetaService } from '@/services/receta';
import { useToast } from '@/contexts/ToastContext';
import { useAuth } from '@/hooks/useAuth';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { 
  BeakerIcon, 
  PaperClipIcon, 
  DocumentPlusIcon, 
  ClipboardDocumentCheckIcon,
  ShieldCheckIcon,
  ExclamationTriangleIcon,
  PrinterIcon,
  CheckCircleIcon,
  UsersIcon,
  XMarkIcon,
  PlusIcon,
  MagnifyingGlassIcon
} from '@heroicons/react/24/outline';

const schema = z.object({
  subjetivo: z.string().min(5, 'S: detalle el motivo (mín. 5 car.)'),
  objetivo: z.string().min(5, 'O: detalle hallazgos (mín. 5 car.)'),
  analisis: z.string().min(5, 'A: detalle el juicio clínico (mín. 5 car.)'),
  plan: z.string().min(5, 'P: reporte el plan de acción (mín. 5 car.)'),
  especialidadDerivacion: z.string().optional(),
  motivoDerivacion: z.string().optional(),
});

const ConsultaMedica = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { user } = useAuth();
  
  const [isSaved, setIsSaved] = useState(false);
  const [triaje, setTriaje] = useState(null);
  const [loading, setLoading] = useState(true);
  const [files, setFiles] = useState([]);
  const [especialidades, setEspecialidades] = useState([]);
  const [medicos, setMedicos] = useState([]);
  const [medicamentos, setMedicamentos] = useState([]);
  const [proximoDoctorId, setProximoDoctorId] = useState('');
  const [consultaMedicoId, setConsultaMedicoId] = useState(null);
  
  // Modals state
  const [showRecipeModal, setShowRecipeModal] = useState(false);
  const [showErratasModal, setShowErratasModal] = useState(false);
  
  // Recipe State
  const [recipeItems, setRecipeItems] = useState([{ medicamentoId: 0, nombre: '', dosis: '', duracion: '', cantidadRecetada: 1 }]);

  const consultaId = Number(searchParams.get('id'));
  const pacienteId = Number(searchParams.get('pacienteId'));

  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [triajeData, espData, medicosData, medData, existingConsulta] = await Promise.all([
          triajeService.getByPaciente(pacienteId),
          especialidadService.getAll(),
          personalMedicoService.getAll(),
          medicamentoService.getAll(),
          consultaId ? consultaService.getById(consultaId) : Promise.resolve(null)
        ]);

        if (triajeData?.length > 0) setTriaje(triajeData[triajeData.length - 1]);
        setEspecialidades(espData);
        setMedicos(medicosData);
        setMedicamentos(medData);

        if (existingConsulta) {
           // Guardar el médico asignado a esta consulta (puede ser diferente al usuario logueado)
           if (existingConsulta.personalMedicoId) {
               setConsultaMedicoId(existingConsulta.personalMedicoId);
           }
           if (existingConsulta.estado === 'Atendido') {
               setIsSaved(true);
               reset({
                  subjetivo: existingConsulta.subjetivo,
                  objetivo: existingConsulta.objetivo,
                  analisis: existingConsulta.analisis,
                  plan: existingConsulta.plan,
                  especialidadDerivacion: existingConsulta.especialidadDerivacion,
                  motivoDerivacion: existingConsulta.motivoDerivacion
               });
           }
        }
      } catch (err) {
        showToast('error', 'Error al cargar contexto clínico');
      } finally {
        setLoading(false);
      }
    };
    if (pacienteId) {
        fetchData();
    } else {
        setLoading(false);
    }
  }, [pacienteId, consultaId, showToast]);

  const onSubmit = async (data) => {
    try {
      // Usar el medicoId del usuario logueado; si no tiene (ej: recepcionista)
      // intentar usar el médico ya asignado a esta consulta.
      const medicoIdFinal = user?.medicoId || consultaMedicoId;

      if (!medicoIdFinal) {
          return showToast('error', 'No se puede determinar el médico responsable de esta consulta.');
      }

      const payload = {
        id: consultaId || undefined,
        pacienteId,
        personalMedicoId: medicoIdFinal,
        usuarioId: user.id,
        fechaHora: new Date().toISOString(),
        estado: 'Atendido',
        precio: 0,
        ...data,
      };

      if (consultaId) {
        await consultaService.update(consultaId, payload);
      } else {
        await consultaService.create(payload);
      }
      
      setIsSaved(true);
      showToast('success', 'Consulta médica guardada y bloqueada.');
    } catch (err) {
      showToast('error', 'Falló el guardado: ' + (err.response?.data || err.message));
    }
  };

  const handleRecipeSubmit = async () => {
    try {
        const validItems = recipeItems.filter(i => i.medicamentoId > 0);
        if (validItems.length === 0) return showToast('error', 'La receta debe tener al menos un medicamento válido seleccionado');

        const payload = {
            consultaId,
            fechaEmision: new Date().toISOString(),
            indicacionesGenerales: "Receta emitida digitalmente mediante Dashboard Médico.",
            items: validItems.map(item => ({
                medicamentoId: item.medicamentoId,
                dosis: item.dosis,
                duracion: item.duracion,
                cantidadRecetada: Number(item.cantidadRecetada)
            }))
        };

        await recetaService.create(payload);
        
        showToast('success', 'Receta digital emitida correctamente.');
        setShowRecipeModal(false);
    } catch (err) {
        showToast('error', 'Error al emitir receta digital');
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-[60vh] space-y-4">
        <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-800 rounded-full animate-spin"></div>
        <p className="text-sm font-black animate-pulse tracking-[0.3em] text-primary-900 uppercase">Sincronizando Expediente</p>
    </div>
  );

  if (!pacienteId) return (
     <div className="flex flex-col items-center justify-center h-[65vh] text-center space-y-10 animate-fade-in px-4">
         <div className="p-12 bg-white rounded-[4rem] shadow-premium relative">
             <BeakerIcon className="w-24 h-24 text-primary-800/10" />
             <div className="absolute -bottom-2 -right-2 bg-primary-800 text-white p-4 rounded-3xl shadow-xl">
                 <UsersIcon className="w-8 h-8" />
             </div>
         </div>
         <div className="space-y-4">
             <h2 className="text-4xl font-black text-neutral-800 tracking-tighter">Atención Médica Digital</h2>
             <p className="text-neutral-500 font-medium max-w-sm mx-auto leading-relaxed">
                 Para iniciar el protocolo SOAP o ver un historial, debe seleccionar un paciente activo desde el buscador institucional.
             </p>
         </div>
         <Button variant="primary" size="lg" onClick={() => navigate('/pacientes')} className="px-12 rounded-3xl shadow-primary-xl">
             Abrir Buscador de Pacientes
         </Button>
     </div>
  );

  return (
    <div className="max-w-6xl mx-auto space-y-10 pb-20 mt-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-1">
        <div>
            <h1 className="text-4xl font-black text-neutral-800 flex items-center gap-4 tracking-tighter">
                Consulta Médica Digital
            </h1>
            <p className="text-neutral-400 font-bold mt-1 uppercase tracking-widest text-[10px]">Expediente Clínico Bajo Protocolo SOAP</p>
        </div>
        
        {isSaved ? (
          <div className="flex items-center gap-4 px-8 py-4 bg-emerald-50 text-emerald-700 rounded-[2rem] border border-emerald-100 shadow-emerald-sm animate-fade-in">
            <ShieldCheckIcon className="w-8 h-8 opacity-40" />
            <div>
                <p className="text-[10px] font-black uppercase tracking-widest leading-none mb-1">Estatus del Registro</p>
                <p className="text-xs font-black">DOCUMENTO BLOQUEADO E INMUTABLE</p>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3 px-6 py-3 bg-primary-50 rounded-2xl border border-primary-100/50">
            <div className="w-2.5 h-2.5 bg-primary-600 rounded-full animate-ping"></div>
            <p className="text-[10px] font-black text-primary-800 uppercase tracking-widest">Atención en Proceso</p>
          </div>
        )}
      </div>

      {/* Triaje Summary */}
      <div className="bg-white rounded-[3rem] shadow-premium p-10 border border-neutral-100 relative group overflow-hidden">
        <div className="absolute top-0 right-0 p-8 text-neutral-50 opacity-10 group-hover:opacity-100 transition-opacity">
            <ClipboardDocumentCheckIcon className="w-32 h-32" />
        </div>
        
        <h3 className="text-[10px] font-black text-neutral-400 uppercase tracking-[0.2em] flex items-center gap-3 mb-10">
            <div className="w-6 h-6 bg-primary-50 text-primary-600 rounded-lg flex items-center justify-center">
                <ClipboardDocumentCheckIcon className="w-4 h-4" /> 
            </div>
            Signos Vitales y Triaje Previo
        </h3>
        
        <div className="grid grid-cols-2 md:grid-cols-5 gap-10 relative">
            {triaje ? (
              <>
                <div className="space-y-1">
                    <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest leading-none">Peso Corporal</p>
                    <p className="text-2xl font-black text-neutral-800">{triaje.peso} <span className="text-xs font-bold text-neutral-300">kg</span></p>
                </div>
                <div className="space-y-1">
                    <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest leading-none">Talla / Estatura</p>
                    <p className="text-2xl font-black text-neutral-800">{triaje.talla} <span className="text-xs font-bold text-neutral-300">cm</span></p>
                </div>
                <div className="space-y-1">
                    <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest leading-none">Presión Art.</p>
                    <p className="text-2xl font-black text-rose-600 tracking-tight">{triaje.presion || triaje.presionArterial}</p>
                </div>
                <div className="space-y-1">
                    <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest leading-none">Pulso / FC</p>
                    <p className="text-2xl font-black text-neutral-800">{triaje.pulso || triaje.frecuenciaCardiaca} <span className="text-xs font-bold text-neutral-300">bpm</span></p>
                </div>
                <div className="space-y-1">
                    <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest leading-none">Saturación O2</p>
                    <p className="text-2xl font-black text-primary-600">{triaje.saturacion}%</p>
                </div>
              </>
            ) : (
                <div className="col-span-5 bg-amber-50 p-8 rounded-[2rem] border-2 border-dashed border-amber-200 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                        <ExclamationTriangleIcon className="w-10 h-10 text-amber-500" />
                        <p className="text-sm font-bold text-amber-900 leading-tight">No se han registrado signos vitales previos para esta atención clínica.</p>
                    </div>
                    <Button variant="primary" size="sm" className="bg-amber-600 hover:bg-amber-700 shadow-amber-xl" onClick={() => navigate(`/triaje?pacienteId=${pacienteId}&consultaId=${consultaId}`)}>
                        Registrar Triaje Ahora
                    </Button>
                </div>
            )}
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Subjetivo Section */}
          <div className={`bg-white p-10 rounded-[3.5rem] shadow-premium border transition-all duration-300 ${isSaved ? 'opacity-80 scale-[0.98]' : 'hover:border-primary-200'}`}>
            <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-primary-900 text-white rounded-2xl flex items-center justify-center font-black shadow-lg shadow-indigo-200">S</div>
                <label className="text-lg font-black text-neutral-800 tracking-tight uppercase">Subjetivo</label>
            </div>
            <textarea 
               {...register('subjetivo')} 
               disabled={isSaved}
               className="w-full min-h-[160px] p-8 rounded-[2rem] bg-neutral-50 ring-1 ring-neutral-100 focus:ring-4 focus:ring-primary-900/5 focus:bg-white outline-none transition-all text-sm font-bold leading-relaxed"
               placeholder="Motivo de consulta y síntomas referidos por el paciente..."
            />
            {errors.subjetivo && <p className="text-xs text-rose-500 font-black mt-3 px-4">{errors.subjetivo.message}</p>}
          </div>

          {/* Objetivo Section */}
          <div className={`bg-white p-10 rounded-[3.5rem] shadow-premium border transition-all duration-300 ${isSaved ? 'opacity-80 scale-[0.98]' : 'hover:border-emerald-200'}`}>
            <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-emerald-600 text-white rounded-2xl flex items-center justify-center font-black shadow-lg shadow-emerald-200">O</div>
                <label className="text-lg font-black text-neutral-800 tracking-tight uppercase">Objetivo</label>
            </div>
            <textarea 
               {...register('objetivo')} 
               disabled={isSaved}
               className="w-full min-h-[160px] p-8 rounded-[2rem] bg-neutral-50 ring-1 ring-neutral-100 focus:ring-4 focus:ring-emerald-600/5 focus:bg-white outline-none transition-all text-sm font-bold leading-relaxed"
               placeholder="Examen físico y hallazgos clínicos observados..."
            />
            {errors.objetivo && <p className="text-xs text-rose-500 font-black mt-3 px-4">{errors.objetivo.message}</p>}
          </div>

          {/* Análisis Section */}
          <div className={`bg-white p-10 rounded-[3.5rem] shadow-premium border transition-all duration-300 ${isSaved ? 'opacity-80 scale-[0.98]' : 'hover:border-amber-300'}`}>
            <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-amber-500 text-white rounded-2xl flex items-center justify-center font-black shadow-lg shadow-amber-200">A</div>
                <label className="text-lg font-black text-neutral-800 tracking-tight uppercase">Análisis</label>
            </div>
            <textarea 
               {...register('analisis')} 
               disabled={isSaved}
               className="w-full min-h-[160px] p-8 rounded-[2rem] bg-neutral-50 ring-1 ring-neutral-100 focus:ring-4 focus:ring-amber-500/5 focus:bg-white outline-none transition-all text-sm font-bold leading-relaxed"
               placeholder="Juicio clínico, diagnósticos presuntivos y razonamiento..."
            />
            {errors.analisis && <p className="text-xs text-rose-500 font-black mt-3 px-4">{errors.analisis.message}</p>}
          </div>

          {/* Plan Section */}
          <div className={`bg-white p-10 rounded-[3.5rem] shadow-premium border transition-all duration-300 ${isSaved ? 'opacity-80 scale-[0.98]' : 'hover:border-rose-300'}`}>
            <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-rose-600 text-white rounded-2xl flex items-center justify-center font-black shadow-lg shadow-rose-200">P</div>
                <label className="text-lg font-black text-neutral-800 tracking-tight uppercase">Plan</label>
            </div>
            <textarea 
               {...register('plan')} 
               disabled={isSaved}
               className="w-full min-h-[160px] p-8 rounded-[2rem] bg-neutral-50 ring-1 ring-neutral-100 focus:ring-4 focus:ring-rose-600/5 focus:bg-white outline-none transition-all text-sm font-bold leading-relaxed"
               placeholder="Tratamiento, exámenes complementarios y pautas de seguimiento..."
            />
            {errors.plan && <p className="text-xs text-rose-500 font-black mt-3 px-4">{errors.plan.message}</p>}
          </div>
        </div>

        {/* Optional Derivation Section */}
        <div className="bg-neutral-50 p-10 rounded-[3rem] border-2 border-dashed border-neutral-200 space-y-8">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-white rounded-2xl text-primary-800 shadow-sm">
                        <DocumentPlusIcon className="w-6 h-6" />
                    </div>
                    <div>
                        <h3 className="text-lg font-black text-neutral-800 tracking-tight leading-none">Interconsulta y Derivación</h3>
                        <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest mt-1">Opcional: Solo si el caso requiere seguimiento especializado</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                    <label className="text-[10px] font-black text-neutral-500 uppercase tracking-widest ml-4">Especialidad de Destino</label>
                    <select 
                        {...register('especialidadDerivacion')}
                        disabled={isSaved}
                        className="w-full h-14 px-8 rounded-2xl bg-white border border-neutral-100 focus:ring-4 focus:ring-primary-900/5 outline-none font-bold text-sm appearance-none shadow-sm"
                    >
                        <option value="">-- No requiere derivación --</option>
                        {especialidades.map(esp => (
                            <option key={esp.id} value={esp.nombre}>{esp.nombre}</option>
                        ))}
                    </select>
                </div>
                <div className="space-y-2">
                    <label className="text-[10px] font-black text-neutral-500 uppercase tracking-widest ml-4">Motivo de Interconsulta</label>
                    <input 
                        {...register('motivoDerivacion')}
                        disabled={isSaved}
                        className="w-full h-14 px-8 rounded-2xl bg-white border border-neutral-100 focus:ring-4 focus:ring-primary-900/5 outline-none font-bold text-sm shadow-sm"
                        placeholder="Ej: Evaluación por cardiología preventiva..."
                    />
                </div>
            </div>
        </div>

        <div className="flex justify-end gap-4 p-6 bg-neutral-50 rounded-[2.5rem]">
           {!isSaved && (
               <Button variant="primary" type="submit" loading={isSubmitting} size="lg" icon={CheckCircleIcon} className="px-12 shadow-primary-xl">
                    Consolidar Atención
               </Button>
           )}
           {isSaved && (
               <div className="flex gap-4">
                  <Button variant="outline" type="button" icon={PrinterIcon} onClick={() => setShowRecipeModal(true)}>Receta Digital</Button>
                  <Button variant="ghost" onClick={() => navigate('/agenda')}>Cerrar Expediente</Button>
               </div>
           )}
        </div>
      </form>

      {/* RECETA MODAL */}
      {showRecipeModal && (
        <div className="fixed inset-0 bg-primary-900/70 backdrop-blur-xl z-50 flex items-center justify-center p-6 animate-fade-in">
          <div className="bg-white rounded-[3.5rem] shadow-2xl w-full max-w-4xl overflow-hidden animate-in zoom-in duration-300">
             <div className="px-12 py-10 bg-primary-900 text-white flex items-center justify-between">
                <div className="flex items-center gap-5">
                   <div className="p-4 bg-white/10 rounded-3xl">
                      <PrinterIcon className="w-8 h-8" />
                   </div>
                   <div>
                       <h3 className="text-2xl font-black tracking-tight leading-none">Prescripción Médica</h3>
                       <p className="text-primary-300/40 text-[10px] font-black uppercase tracking-[0.2em] mt-1.5">Módulo de Farmacia Integrado</p>
                   </div>
                </div>
                <button onClick={() => setShowRecipeModal(false)} className="p-3 bg-white/5 hover:bg-white/10 rounded-full transition-all">
                   <XMarkIcon className="w-6 h-6" />
                </button>
             </div>
             
             <div className="p-12 space-y-10">
                <div className="space-y-6">
                   <div className="grid grid-cols-12 gap-8 px-6 font-black text-[10px] text-neutral-400 uppercase tracking-widest mb-2">
                       <div className="col-span-5">Medicamento</div>
                       <div className="col-span-3">Dosis</div>
                       <div className="col-span-2">Duración</div>
                       <div className="col-span-1 text-center">Cant.</div>
                   </div>
                   
                   <div className="max-h-[300px] overflow-y-auto space-y-4 pr-2 scrollbar-thin">
                      {recipeItems.map((item, idx) => (
                        <div key={idx} className="grid grid-cols-12 gap-4 items-center animate-in slide-in-from-left duration-200">
                           <div className="col-span-5 relative">
                               <input 
                                  list={`med-list-${idx}`}
                                  className="w-full h-14 px-8 rounded-2xl bg-neutral-50 ring-1 ring-neutral-100 focus:ring-4 focus:ring-primary-900/5 outline-none font-bold text-sm"
                                  placeholder="Escriba..."
                                  value={item.nombre}
                                  onChange={(e) => {
                                      const val = e.target.value;
                                      const med = medicamentos.find(m => m.nombre === val);
                                      const newItems = [...recipeItems];
                                      newItems[idx].nombre = val;
                                      newItems[idx].medicamentoId = med ? med.id : 0;
                                      setRecipeItems(newItems);
                                  }}
                               />
                               <datalist id={`med-list-${idx}`}>
                                   {medicamentos.map(m => <option key={m.id} value={m.nombre} />)}
                               </datalist>
                           </div>
                           <div className="col-span-3">
                               <input 
                                  className="w-full h-14 px-5 rounded-2xl bg-neutral-50 ring-1 ring-neutral-100 focus:ring-4 focus:ring-primary-900/5 outline-none font-bold text-sm"
                                  placeholder="1 c/ 8h"
                                  value={item.dosis}
                                  onChange={(e) => {
                                      const newItems = [...recipeItems];
                                      newItems[idx].dosis = e.target.value;
                                      setRecipeItems(newItems);
                                  }}
                               />
                           </div>
                           <div className="col-span-2">
                               <input 
                                  className="w-full h-14 px-5 rounded-2xl bg-neutral-50 ring-1 ring-neutral-100 focus:ring-4 focus:ring-primary-900/5 outline-none font-bold text-sm"
                                  placeholder="7 días"
                                  value={item.duracion}
                                  onChange={(e) => {
                                      const newItems = [...recipeItems];
                                      newItems[idx].duracion = e.target.value;
                                      setRecipeItems(newItems);
                                  }}
                               />
                           </div>
                           <div className="col-span-1">
                               <input 
                                  type="number"
                                  className="w-full h-14 px-2 text-center rounded-2xl bg-neutral-50 ring-1 ring-neutral-100 focus:ring-4 focus:ring-primary-900/5 outline-none font-bold text-sm"
                                  value={item.cantidadRecetada}
                                  onChange={(e) => {
                                      const newItems = [...recipeItems];
                                      newItems[idx].cantidadRecetada = e.target.value;
                                      setRecipeItems(newItems);
                                  }}
                               />
                           </div>
                           <div className="col-span-1 flex justify-center">
                               <button onClick={() => setRecipeItems(recipeItems.filter((_, i) => i !== idx))} className="text-neutral-200 hover:text-rose-500 transition-colors">
                                  <XMarkIcon className="w-5 h-5" />
                               </button>
                           </div>
                        </div>
                      ))}
                   </div>
                   
                   <button 
                      onClick={() => setRecipeItems([...recipeItems, { medicamentoId: 0, nombre: '', dosis: '', duracion: '', cantidadRecetada: 1 }])}
                      className="group flex items-center gap-3 px-6 py-2 text-[10px] font-black text-primary-600 hover:text-primary-800 uppercase tracking-widest transition-all"
                   >
                      <PlusIcon className="w-4 h-4" /> Agregar Medicamento
                   </button>
                </div>
                
                <div className="flex justify-end gap-3 pt-10 border-t border-neutral-50">
                   <Button variant="ghost" onClick={() => setShowRecipeModal(false)}>Cancelar</Button>
                   <Button variant="primary" size="lg" icon={CheckCircleIcon} onClick={handleRecipeSubmit} className="px-10 shadow-primary-xl">Emitir Receta Digital</Button>
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConsultaMedica;
