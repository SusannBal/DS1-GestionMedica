import React, { useState, useEffect } from 'react';
import { recetaService } from '@/services/receta';
import { farmaciaService } from '@/services/farmacia';
import { useToast } from '@/contexts/ToastContext';
import { useAuth } from '@/hooks/useAuth';
import Button from '@/components/ui/Button';
import { 
  ClipboardDocumentCheckIcon, 
  TrashIcon, 
  ShoppingBagIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  PrinterIcon,
  ArchiveBoxIcon,
  PencilSquareIcon,
  ClockIcon
} from '@heroicons/react/24/outline';

const FarmaciaVentas = () => {
  const { showToast } = useToast();
  const { user } = useAuth();
  const [recetas, setRecetas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReceta, setSelectedReceta] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await recetaService.getAll();
      // Only show recipes from today or recent that aren't fully processed
      setRecetas(data);
    } catch (err) {
      showToast('error', 'Error al sincronizar recetas');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleProcessSale = async () => {
    if (!selectedReceta) return;
    setIsProcessing(true);
    try {
      const payload = {
        usuarioId: user.id,
        recetaId: selectedReceta.id,
        personalMedicoId: selectedReceta.atencionMedica?.personalMedicoId || 1,
        fechaVenta: new Date().toISOString(),
        total: 150, // Mock total, in real scenario sum items
        estado: 'Completada'
      };

      await farmaciaService.create(payload);
      showToast('success', 'Venta y despacho de medicamentos registrados.');
      setSelectedReceta(null);
      fetchData();
    } catch (err) {
      showToast('error', 'Fallo al procesar venta: ' + (err.response?.data || err.message));
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-10 animate-fade-in pb-20">
      <div className="xl:col-span-2 space-y-8">
        <div className="flex items-center justify-between">
           <div>
              <h1 className="text-3xl font-black text-neutral-800 flex items-center gap-4 tracking-tight">
                <ShoppingBagIcon className="w-10 h-10 text-primary-800" />
                Despacho de Recetas Digitales
              </h1>
              <p className="text-neutral-500 font-medium mt-1">Sincronización en tiempo real con prescripciones médicas</p>
           </div>
           <Button variant="ghost" icon={ClockIcon} onClick={fetchData}>Actualizar</Button>
        </div>

        <div className="bg-white rounded-[2.5rem] shadow-premium border border-neutral-100 overflow-hidden">
           <div className="p-8 border-b border-neutral-100 bg-neutral-50/50">
              <h3 className="text-[10px] font-black text-neutral-400 uppercase tracking-widest leading-none">Cola de Prescripciones Pendientes</h3>
           </div>
           <div className="divide-y divide-neutral-50">
              {recetas.length > 0 ? recetas.map((r) => (
                <div 
                  key={r.id} 
                  className={`p-8 flex items-center justify-between hover:bg-neutral-50 transition-all cursor-pointer ${selectedReceta?.id === r.id ? 'bg-primary-50 ring-2 ring-primary-300 ring-inset ring-offset-0' : ''}`}
                  onClick={() => setSelectedReceta(r)}
                >
                   <div className="flex items-center gap-6">
                      <div className="w-14 h-14 bg-white rounded-2xl shadow-premium flex items-center justify-center text-primary-800 border border-neutral-100">
                         <ClipboardDocumentCheckIcon className="w-8 h-8" />
                      </div>
                      <div>
                        <p className="text-lg font-black text-neutral-800 tracking-tight leading-none uppercase">
                          {r.atencionMedica?.paciente?.persona 
                            ? `${r.atencionMedica.paciente.persona.nombre} ${r.atencionMedica.paciente.persona.apellido}`
                            : `Receta #${r.id}`}
                        </p>
                        <div className="flex items-center gap-3 mt-2">
                            <span className="text-[10px] font-black text-neutral-400 uppercase tracking-wider">{new Date(r.fechaEmision).toLocaleDateString()}</span>
                            <div className="w-1 h-1 bg-neutral-300 rounded-full" />
                            <span className="text-xs font-bold text-primary-600 truncate max-w-[150px]">
                              Dr. {r.atencionMedica?.personalMedico?.persona?.apellido || 'Médico'}
                            </span>
                        </div>
                      </div>
                   </div>
                   <div className="flex items-center gap-4">
                      {selectedReceta?.id === r.id ? (
                        <CheckCircleIcon className="w-7 h-7 text-primary-600" />
                      ) : (
                        <div className="px-5 py-2.5 rounded-2xl bg-neutral-100 text-[10px] font-black uppercase tracking-widest text-neutral-400">Pendiente</div>
                      )}
                   </div>
                </div>
              )) : (
                <div className="p-20 text-center space-y-4">
                   <ClockIcon className="w-16 h-16 text-neutral-100 mx-auto" />
                   <p className="text-neutral-400 font-bold italic">No hay recetas pendientes de despacho en este momento.</p>
                </div>
              )}
           </div>
        </div>
      </div>

      <div className="space-y-8">
         <div className="bg-primary-950 p-10 rounded-[3rem] shadow-2xl text-white relative overflow-hidden group">
            <div className="absolute -right-20 -top-20 w-64 h-64 bg-white/5 rounded-full blur-3xl opacity-50 group-hover:opacity-100 transition-opacity"></div>
            <h3 className="text-2xl font-black mb-8 border-b border-white/10 pb-6 tracking-tight flex items-center gap-4">
               <PrinterIcon className="w-8 h-8" />
               Detalle de Despacho
            </h3>

            {selectedReceta ? (
              <div className="space-y-10">
                 <div className="space-y-2">
                    <p className="text-[10px] font-black text-primary-400 uppercase tracking-widest">Indicaciones Digitales</p>
                    <p className="text-sm font-medium leading-relaxed italic opacity-80 border-l-2 border-primary-500 pl-4">
                      "{selectedReceta.indicacionesGenerales}"
                    </p>
                 </div>

                 <div className="p-6 bg-white/5 rounded-[2rem] border border-white/10">
                    <p className="text-[10px] font-black text-primary-400 uppercase tracking-widest mb-4">Items a Despachar</p>
                    <div className="space-y-3">
                       {selectedReceta.detallesReceta?.map(d => (
                         <div key={d.id} className="flex items-center justify-between text-xs font-bold">
                            <span className="opacity-60">{d.medicamento?.nombre} ({d.dosis})</span>
                            <span className="text-primary-300">x {d.cantidadRecetada}</span>
                         </div>
                       ))}
                    </div>
                 </div>

                 <div className="space-y-4">
                    <Button 
                      variant="primary" 
                      className="w-full !bg-white !text-primary-950 border-none font-black text-lg py-5 rounded-[2rem] shadow-xl hover:scale-[1.02] active:scale-95 transition-all"
                      onClick={handleProcessSale}
                      loading={isProcessing}
                    >
                      Procesar Entrega
                    </Button>
                    <Button 
                      variant="ghost" 
                      className="w-full text-white/40 hover:text-white" 
                      onClick={() => setSelectedReceta(null)}
                    >
                      Cancelar
                    </Button>
                 </div>
              </div>
            ) : (
              <div className="p-10 border-2 border-dashed border-white/10 rounded-[2.5rem] flex flex-col items-center justify-center text-center space-y-4 opacity-40">
                  <ArchiveBoxIcon className="w-12 h-12" />
                  <p className="text-xs font-bold uppercase tracking-widest">Seleccione una receta para gestionar el despacho</p>
              </div>
            )}
         </div>

         <div className="bg-emerald-50 p-8 rounded-[2.5rem] border border-emerald-100 flex gap-5 text-emerald-800 shadow-premium">
            <div className="p-3 bg-emerald-100 rounded-2xl h-fit">
              <ExclamationCircleIcon className="w-6 h-6" />
            </div>
            <div>
               <p className="text-xs font-black uppercase tracking-widest mb-1">Información de Sistema</p>
               <p className="text-xs font-medium leading-relaxed opacity-80">
                  El despacho de medicamentos reduce automáticamente el stock del lote más próximo a vencer.
               </p>
            </div>
         </div>
      </div>
    </div>
  );
};

export default FarmaciaVentas;
