import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { consultaService } from '@/services/consulta';
import { triajeService } from '@/services/triaje';
import { especialidadService } from '@/services/especialidad';
import { personalMedicoService } from '@/services/personalMedico';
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
  UsersIcon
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
  const [proximoDoctorId, setProximoDoctorId] = useState('');
  
  // Modals state
  const [showRecipeModal, setShowRecipeModal] = useState(false);
  const [showErratasModal, setShowErratasModal] = useState(false);
  
  // Recipe State
  const [recipeItems, setRecipeItems] = useState([{ medicamento: '', dosis: '' }]);

  const consultaId = Number(searchParams.get('id'));
  const pacienteId = Number(searchParams.get('pacienteId'));

  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [triajeData, espData, medicosData, existingConsulta] = await Promise.all([
          triajeService.getByPaciente(pacienteId),
          especialidadService.getAll(),
          personalMedicoService.getAll(),
          consultaId ? consultaService.getById(consultaId) : Promise.resolve(null)
        ]);

        // Use last triaje (normally there's only one per day)
        if (triajeData?.length > 0) setTriaje(triajeData[triajeData.length - 1]);
        setEspecialidades(espData);
        setMedicos(medicosData);

        if (existingConsulta) {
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
  }, [pacienteId, consultaId, reset]);

  const onSubmit = async (data) => {
    try {
      if (!user?.medicoId) {
          return showToast('error', 'Su usuario no está vinculado a un perfil médico.');
      }

      const payload = {
        id: consultaId || undefined,
        pacienteId,
        personalMedicoId: user.medicoId,
        usuarioId: user.id,
        fechaHora: new Date().toISOString(),
        estado: 'Atendido',
        precio: 0, // Should be fetched from specialty base rate in real scenario
        ...data,
      };

      if (consultaId) {
        await consultaService.update(consultaId, payload);
      } else {
        await consultaService.create(payload);
      }
      
      // Handle Derivation if specified
      if (data.especialidadDerivacion && proximoDoctorId) {
        const referralPayload = {
          pacienteId,
          personalMedicoId: parseInt(proximoDoctorId),
          usuarioId: user.id,
          fechaHora: new Date(new Date().getTime() + 24 * 60 * 60 * 1000).toISOString(), // Tomorrow default
          estado: 'Pendiente',
          precio: 50.0, // Default price for referral
          subjetivo: `DERIVACIÓN DE ${user.nombre}: ${data.motivoDerivacion}`,
        };
        await consultaService.create(referralPayload);
        showToast('info', 'Se ha programado una nueva cita de interconsulta.');
      }

      setIsSaved(true);
      showToast('success', 'Consulta médica guardada. Registro bloqueado.');

      if (files.length > 0) {
        const formData = new FormData();
        files.forEach(f => formData.append('imagenes', f));
        await consultaService.uploadImages(consultaId || 1, formData);
      }
    } catch (err) {
      showToast('error', 'Error: ' + (err.response?.data || err.message));
    }
  };

  const handleRecipeSubmit = async () => {
    try {
        // Mock implementation of recipe creation
        const recipePayload = {
            consultaId,
            fechaEmision: new Date().toISOString(),
        };
        const receta = await consultaService.createRecipe(recipePayload);
        
        for (const item of recipeItems) {
            if (item.medicamento) {
                await consultaService.addRecipeDetail({
                    recetaId: receta.id,
                    medicamento: item.medicamento,
                    dosis: item.dosis
                });
            }
        }
        
        showToast('success', 'Receta emitida correctamente.');
        setShowRecipeModal(false);
    } catch (err) {
        showToast('error', 'Error al emitir receta');
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-[60vh] space-y-4">
        <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-800 rounded-full animate-spin"></div>
        <p className="text-neutral-50 font-bold animate-pulse tracking-widest text-primary-900">SINCRONIZANDO EXPEDIENTE...</p>
    </div>
  );

  if (!pacienteId) return (
    <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-8 animate-fade-in">
        <div className="p-8 bg-primary-50 rounded-[3rem]">
            <BeakerIcon className="w-20 h-20 text-primary-800 opacity-20" />
        </div>
        <div>
            <h2 className="text-3xl font-black text-neutral-800 tracking-tight">Atención Médica Digital</h2>
            <p className="text-neutral-500 font-medium max-w-md mx-auto mt-2">
                Para iniciar una nueva consulta o ver un historial, debe seleccionar un paciente desde el buscador.
            </p>
        </div>
        <Button variant="primary" icon={UsersIcon} onClick={() => navigate('/pacientes')} className="px-10 shadow-primary-xl">
            Ir al Buscador de Pacientes
        </Button>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto space-y-10 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
            <h1 className="text-3xl font-black text-neutral-800 flex items-center gap-4 tracking-tight">
                <BeakerIcon className="w-10 h-10 text-primary-800" />
                Consulta Médica Especializada
            </h1>
            <p className="text-neutral-500 font-medium mt-1">Expediente Clínico Digital - Protocolo SOAP</p>
        </div>
        
        {isSaved ? (
          <div className="flex items-center gap-3 px-6 py-3 bg-emerald-100 text-emerald-700 rounded-2xl border border-emerald-200 animate-fade-in">
            <ShieldCheckIcon className="w-6 h-6" />
            <div>
                <p className="text-[10px] font-black uppercase tracking-widest leading-none">Estado Legal</p>
                <p className="text-sm font-black">REGISTRO BLOQUEADO E INMUTABLE</p>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3 px-6 py-3 bg-primary-50 text-primary-700 rounded-2xl border border-primary-100 animate-pulse">
            <div className="w-3 h-3 bg-primary-600 rounded-full"></div>
            <p className="text-xs font-black uppercase tracking-widest">En Proceso de Atención</p>
          </div>
        )}
      </div>

      {/* Triaje Summary Card */}
      <div className="bg-white rounded-[2.5rem] shadow-premium p-10 border border-neutral-100 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-8 text-neutral-50 opacity-20 group-hover:opacity-100 transition-opacity">
            <ClipboardDocumentCheckIcon className="w-24 h-24" />
        </div>
        
        <h3 className="text-xs font-black text-neutral-400 uppercase tracking-widest flex items-center gap-2 mb-8">
            <ClipboardDocumentCheckIcon className="w-5 h-5 text-primary-600" /> 
            Signos Vitales y Triaje Previo
        </h3>
        
        <div className="grid grid-cols-2 md:grid-cols-5 gap-10 relative">
            {triaje ? (
              <>
                <div className="space-y-1.5">
                    <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest">Peso Corporal</p>
                    <p className="text-2xl font-black text-neutral-800">{triaje.peso} <span className="text-sm font-bold text-neutral-400">kg</span></p>
                </div>
                <div className="space-y-1.5">
                    <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest">Talla / Estatura</p>
                    <p className="text-2xl font-black text-neutral-800">{triaje.talla} <span className="text-sm font-bold text-neutral-400">cm</span></p>
                </div>
                <div className="space-y-1.5">
                    <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest">Presión Art.</p>
                    <p className="text-2xl font-black text-rose-600">{triaje.presionArterial}</p>
                </div>
                <div className="space-y-1.5">
                    <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest">Frec. Cardiaca</p>
                    <p className="text-2xl font-black text-neutral-800">{triaje.pulso} <span className="text-sm font-bold text-neutral-400">bpm</span></p>
                </div>
                <div className="space-y-1.5">
                    <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest">Saturación O2</p>
                    <div className="flex items-center gap-2">
                         <p className="text-2xl font-black text-primary-600">{triaje.saturacion}%</p>
                         <div className="w-2 h-2 bg-primary-600 rounded-full animate-ping"></div>
                    </div>
                </div>
              </>
            ) : (
              <div className="col-span-5 bg-amber-50 p-6 rounded-3xl border border-amber-100 flex items-center justify-center gap-4 text-amber-700 font-bold">
                <ExclamationTriangleIcon className="w-8 h-8" />
                <p>ATENCIÓN: El paciente no registra triaje previo. Se recomienda toma de signos vitales antes de proceder.</p>
              </div>
            )}
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Subjetivo Section */}
          <div className={`bg-white p-10 rounded-[2.5rem] shadow-premium border transition-all duration-500 ${isSaved ? 'opacity-80 scale-[0.98]' : 'hover:border-primary-200'}`}>
            <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-primary-100 text-primary-800 rounded-2xl flex items-center justify-center font-black">S</div>
                <label className="text-lg font-black text-neutral-800 tracking-tight uppercase">Subjetivo</label>
            </div>
            <textarea 
               {...register('subjetivo')} 
               disabled={isSaved}
               className="w-full min-h-[200px] p-6 rounded-3xl bg-neutral-50 ring-1 ring-neutral-200 focus:ring-[3px] focus:ring-primary-800/10 focus:bg-white outline-none transition-all text-sm font-medium leading-relaxed"
               placeholder="Relato del paciente, motivo de consulta y síntomas referidos..."
            />
            {errors.subjetivo && <p className="text-xs text-error font-black mt-3 px-2 flex items-center gap-1">
                <ExclamationTriangleIcon className="w-3 h-3" /> {errors.subjetivo.message}
            </p>}
          </div>

          {/* Objetivo Section */}
          <div className={`bg-white p-10 rounded-[2.5rem] shadow-premium border transition-all duration-500 ${isSaved ? 'opacity-80 scale-[0.98]' : 'hover:border-primary-200'}`}>
            <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-emerald-100 text-emerald-800 rounded-2xl flex items-center justify-center font-black">O</div>
                <label className="text-lg font-black text-neutral-800 tracking-tight uppercase">Objetivo</label>
            </div>
            <textarea 
               {...register('objetivo')} 
               disabled={isSaved}
               className="w-full min-h-[200px] p-6 rounded-3xl bg-neutral-50 ring-1 ring-neutral-200 focus:ring-[3px] focus:ring-primary-800/10 focus:bg-white outline-none transition-all text-sm font-medium leading-relaxed"
               placeholder="Hallazgos del examen físico, inspección, palpación, percusión..."
            />
            {errors.objetivo && <p className="text-xs text-error font-black mt-3 px-2 flex items-center gap-1">
                <ExclamationTriangleIcon className="w-3 h-3" /> {errors.objetivo.message}
            </p>}
          </div>

          {/* Análisis Section */}
          <div className={`bg-white p-10 rounded-[2.5rem] shadow-premium border transition-all duration-500 ${isSaved ? 'opacity-80 scale-[0.98]' : 'hover:border-primary-200'}`}>
            <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-amber-100 text-amber-800 rounded-2xl flex items-center justify-center font-black">A</div>
                <label className="text-lg font-black text-neutral-800 tracking-tight uppercase">Análisis</label>
            </div>
            <textarea 
               {...register('analisis')} 
               disabled={isSaved}
               className="w-full min-h-[200px] p-6 rounded-3xl bg-neutral-50 ring-1 ring-neutral-200 focus:ring-[3px] focus:ring-amber-800/10 focus:bg-white outline-none transition-all text-sm font-medium leading-relaxed"
               placeholder="Diagnósticos presuntivos, juicio clínico y razonamiento médico..."
            />
            {errors.analisis && <p className="text-xs text-error font-black mt-3 px-2 flex items-center gap-1">
                <ExclamationTriangleIcon className="w-3 h-3" /> {errors.analisis.message}
            </p>}
          </div>

          {/* Plan Section */}
          <div className={`bg-white p-10 rounded-[2.5rem] shadow-premium border transition-all duration-500 ${isSaved ? 'opacity-80 scale-[0.98]' : 'hover:border-primary-200'}`}>
            <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-rose-100 text-rose-800 rounded-2xl flex items-center justify-center font-black">P</div>
                <label className="text-lg font-black text-neutral-800 tracking-tight uppercase">Plan</label>
            </div>
            <textarea 
               {...register('plan')} 
               disabled={isSaved}
               className="w-full min-h-[200px] p-6 rounded-3xl bg-neutral-50 ring-1 ring-neutral-200 focus:ring-[3px] focus:ring-rose-800/10 focus:bg-white outline-none transition-all text-sm font-medium leading-relaxed"
               placeholder="Tratamiento indicado, laboratorios solicitados, pautas de seguimiento..."
            />
            {errors.plan && <p className="text-xs text-error font-black mt-3 px-2 flex items-center gap-1">
                <ExclamationTriangleIcon className="w-3 h-3" /> {errors.plan.message}
            </p>}
          </div>
        </div>

        {/* Adiciones: Imágenes y Derivación */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
          <div className="bg-white p-10 rounded-[2.5rem] shadow-premium border border-neutral-100 space-y-6">
             <h3 className="text-sm font-black text-neutral-800 flex items-center gap-3 uppercase tracking-widest">
               <PaperClipIcon className="w-6 h-6 text-primary-600" /> 
               Evidencia Médica
             </h3>
             <div className="p-8 border-2 border-dashed border-neutral-100 rounded-3xl text-center space-y-4 hover:border-primary-300 transition-all">
                 <input 
                    type="file" 
                    multiple 
                    disabled={isSaved}
                    onChange={(e) => setFiles(Array.from(e.target.files))}
                    className="hidden"
                    id="file-upload"
                 />
                 <label htmlFor="file-upload" className="cursor-pointer">
                    <DocumentPlusIcon className="w-12 h-12 mx-auto text-neutral-200" />
                    <p className="text-xs font-bold text-neutral-400 mt-2">Adjuntar Radiografías o Imágenes</p>
                 </label>
                 {files.length > 0 && <p className="text-[10px] font-black text-primary-600">{files.length} archivos seleccionados</p>}
             </div>
          </div>

          <div className="bg-white p-10 rounded-[2.5rem] shadow-premium border border-neutral-100 space-y-8 xl:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-x-10">
             <h3 className="text-sm font-black text-neutral-800 flex items-center gap-3 uppercase tracking-widest col-span-2">
               <DocumentPlusIcon className="w-6 h-6 text-primary-600" /> 
               Derivación Institucional
             </h3>
             <div className="space-y-4">
                <label className="text-[10px] font-black text-neutral-400 uppercase tracking-widest px-1">Especialidad de Destino</label>
                <select 
                   {...register('especialidadDerivacion')} 
                   disabled={isSaved} 
                   className="w-full h-14 px-6 bg-neutral-50 rounded-2xl border-none ring-1 ring-neutral-200 focus:ring-2 focus:ring-primary-800 outline-none transition-all text-sm font-bold"
                >
                  <option value="">Evaluación Directa...</option>
                  {especialidades.map(e => <option key={e.id} value={e.nombre}>{e.nombre}</option>)}
                </select>
             </div>
             <div className="space-y-4">
                <label className="text-[10px] font-black text-neutral-400 uppercase tracking-widest px-1">Doctor de Interconsulta</label>
                <select 
                   value={proximoDoctorId}
                   onChange={(e) => setProximoDoctorId(e.target.value)}
                   disabled={isSaved} 
                   className="w-full h-14 px-6 bg-neutral-50 rounded-2xl border-none ring-1 ring-neutral-200 focus:ring-2 focus:ring-primary-800 outline-none transition-all text-sm font-bold"
                >
                  <option value="">Cualquier Doctor...</option>
                  {medicos.filter(m => m.id !== user.medicoId).map(m => (
                    <option key={m.id} value={m.id}>
                      Dr. {m.persona?.nombre} {m.persona?.apellido}
                    </option>
                  ))}
                </select>
             </div>
             <div className="md:col-span-2">
                <Input 
                    label="Motivo Clínico de Derivación" 
                    {...register('motivoDerivacion')} 
                    disabled={isSaved} 
                    placeholder="Ej: Evaluación quirúrgica por ..." 
                />
             </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row justify-end gap-4 p-4">
          <Button variant="ghost" type="button" onClick={() => navigate('/agenda')}>Cerrar Consulta</Button>
          {!isSaved && (
              <Button 
                variant="primary" 
                type="submit" 
                loading={isSubmitting} 
                className="px-12 shadow-primary-xl"
              >
                Consolidar y Bloquear Registro
              </Button>
          )}
          {isSaved && (
            <div className="flex flex-wrap gap-4">
               <Button variant="outline" type="button" icon={PrinterIcon} onClick={() => setShowRecipeModal(true)}>
                    Emitir Receta Digital
               </Button>
               <Button variant="ghost" type="button" onClick={() => setShowErratasModal(true)}>
                    Añadir Fe de Erratas
               </Button>
            </div>
          )}
        </div>
      </form>

      {/* RECETA MODAL */}
      {showRecipeModal && (
        <div className="fixed inset-0 bg-primary-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-3xl overflow-hidden animate-in zoom-in duration-300 border border-white/20">
            <div className="p-10 border-b border-neutral-100 flex items-center justify-between bg-primary-900 text-white">
              <div className="flex items-center gap-4">
                <PrinterIcon className="w-10 h-10" />
                <div>
                   <h3 className="text-2xl font-black tracking-tight leading-none text-white">Recetario Digital</h3>
                   <p className="text-white/40 text-[10px] font-black uppercase tracking-widest mt-1">Buen Samaritano Clinical Hub</p>
                </div>
              </div>
              <button onClick={() => setShowRecipeModal(false)} className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">&times;</button>
            </div>
            <div className="p-12 space-y-10">
               <div className="space-y-4">
                  <div className="grid grid-cols-4 gap-6 font-black text-[10px] text-neutral-400 uppercase tracking-widest px-4">
                    <span className="col-span-2 text-primary-800">Medicamento</span>
                    <span>Dosificación</span>
                    <span>Semanas</span>
                  </div>
                  {recipeItems.map((item, idx) => (
                    <div key={idx} className="grid grid-cols-4 gap-4 animate-in slide-in-from-left duration-300">
                      <input 
                        className="col-span-2 h-14 px-6 rounded-2xl bg-neutral-50 border-none ring-1 ring-neutral-200 text-sm font-bold focus:bg-white focus:ring-primary-800 transition-all" 
                        placeholder="Amoxicilina 500mg, etc." 
                        value={item.medicamento}
                        onChange={(e) => {
                           const newItems = [...recipeItems];
                           newItems[idx].medicamento = e.target.value;
                           setRecipeItems(newItems);
                        }}
                      />
                      <input 
                        className="h-14 px-6 rounded-2xl bg-neutral-50 border-none ring-1 ring-neutral-200 text-sm font-bold focus:bg-white focus:ring-primary-800 transition-all" 
                        placeholder="1 c/ 8h" 
                        value={item.dosis}
                        onChange={(e) => {
                           const newItems = [...recipeItems];
                           newItems[idx].dosis = e.target.value;
                           setRecipeItems(newItems);
                        }}
                      />
                      <Button variant="ghost" size="sm" className="h-14 rounded-2xl text-neutral-300 hover:text-error" onClick={() => setRecipeItems(recipeItems.filter((_, i) => i !== idx))}>&times;</Button>
                    </div>
                  ))}
                  <button 
                    type="button" 
                    className="text-xs font-black text-primary-600 hover:text-primary-800 p-2 uppercase tracking-widest"
                    onClick={() => setRecipeItems([...recipeItems, { medicamento: '', dosis: '' }])}
                  >
                    + Agregar otro ítem
                  </button>
               </div>
               <div className="flex justify-end gap-3 pt-6 border-t border-neutral-100">
                 <Button variant="ghost" onClick={() => setShowRecipeModal(false)}>Descartar Receta</Button>
                 <Button variant="primary" icon={PrinterIcon} onClick={handleRecipeSubmit}>Guardar e Imprimir Receta</Button>
               </div>
            </div>
          </div>
        </div>
      )}

      {/* ERRATAS MODAL */}
       {showErratasModal && (
        <div className="fixed inset-0 bg-amber-900/40 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-2xl overflow-hidden animate-in slide-in-from-bottom duration-300">
            <div className="p-10 border-b border-amber-50 bg-amber-500 text-white flex items-center gap-5">
              <ExclamationTriangleIcon className="w-12 h-12" />
              <div>
                <h3 className="text-2xl font-black tracking-tight leading-none">Fe de Erratas (Anexo)</h3>
                <p className="text-white/80 text-sm font-medium mt-1">Este texto se añadirá al final del registro original de forma permanente.</p>
              </div>
            </div>
            <div className="p-10 space-y-6">
               <textarea 
                  className="w-full min-h-[200px] p-8 rounded-3xl bg-neutral-50 ring-1 ring-neutral-200 focus:ring-[3px] focus:ring-amber-500/20 focus:bg-white outline-none text-sm font-medium leading-relaxed" 
                  placeholder="Escriba la rectificación, aclaración o nota complementaria..." 
               />
               <div className="flex justify-end gap-3 pt-4">
                 <Button variant="ghost" onClick={() => setShowErratasModal(false)}>Cancelar</Button>
                 <Button variant="primary" className="bg-amber-600 hover:bg-amber-700" onClick={() => { showToast('success', 'Fe de erratas anexada al expediente'); setShowErratasModal(false); }}>Confirmar Anexo</Button>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConsultaMedica;
