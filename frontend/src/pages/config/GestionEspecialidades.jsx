import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { especialidadService } from '@/services/especialidad';
import { useToast } from '@/contexts/ToastContext';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { 
  AcademicCapIcon, 
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
  XMarkIcon,
  QueueListIcon
} from '@heroicons/react/24/outline';

const schema = z.object({
  nombre: z.string().min(3, 'Mínimo 3 caracteres').max(100),
  descripcion: z.string().optional(),
});

const GestionEspecialidades = () => {
  const { showToast } = useToast();
  const [especialidades, setEspecialidades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingEsp, setEditingEsp] = useState(null);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema)
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await especialidadService.getAll();
      setEspecialidades(data);
    } catch (err) {
      showToast('error', 'Error al cargar especialidades');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenModal = (item = null) => {
    setEditingEsp(item);
    if (item) {
      reset({
        nombre: item.nombre,
        descripcion: item.descripcion || ''
      });
    } else {
      reset({
        nombre: '',
        descripcion: ''
      });
    }
    setShowModal(true);
  };

  const onSubmit = async (data) => {
    try {
      if (editingEsp) {
        await especialidadService.update(editingEsp.id, data);
        showToast('success', 'Especialidad actualizada');
      } else {
        await especialidadService.create(data);
        showToast('success', 'Nueva especialidad registrada');
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      showToast('error', 'Fallo al procesar: ' + (err.response?.data || err.message));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar esta especialidad?')) return;
    try {
      await especialidadService.delete(id);
      showToast('success', 'Especialidad eliminada');
      fetchData();
    } catch (err) {
      showToast('error', 'Error al eliminar');
    }
  };

  return (
    <div className="space-y-10 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-neutral-800 flex items-center gap-4 tracking-tight">
             <div className="p-3 bg-amber-500 text-white rounded-2xl shadow-premium">
                <AcademicCapIcon className="w-8 h-8" />
             </div>
             Catálogo de Especialidades Médicas
          </h1>
          <p className="text-neutral-500 font-medium mt-1">Configuración de áreas clínicas y servicios institucionales</p>
        </div>
        <Button variant="primary" icon={PlusIcon} onClick={() => handleOpenModal()} className="shadow-amber-xl bg-amber-600 hover:bg-amber-700">
          Nueva Especialidad
        </Button>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-premium border border-neutral-100 overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 p-10">
          {especialidades.length > 0 ? especialidades.map((e) => (
            <div key={e.id} className="relative bg-neutral-50 p-8 rounded-[2rem] border border-neutral-100 hover:border-amber-200 hover:bg-white transition-all group">
               <div className="absolute top-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleOpenModal(e)} className="p-2 text-amber-600 hover:bg-amber-50 rounded-xl transition-all"><PencilSquareIcon className="w-5 h-5" /></button>
                  <button onClick={() => handleDelete(e.id)} className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl transition-all"><TrashIcon className="w-5 h-5" /></button>
               </div>
               <div className="w-12 h-12 bg-amber-100 text-amber-700 rounded-2xl flex items-center justify-center font-black mb-6">
                 {e.nombre?.[0]}
               </div>
               <h3 className="text-xl font-black text-neutral-800 tracking-tight mb-2 uppercase">{e.nombre}</h3>
               <p className="text-sm text-neutral-500 leading-relaxed font-medium mb-4">
                  {e.descripcion || 'Sin descripción detallada disponible.'}
               </p>
               <div className="flex items-center gap-2 text-[10px] font-black text-neutral-400 uppercase tracking-widest border-t border-neutral-200 pt-4">
                  <QueueListIcon className="w-4 h-4" />
                  ID: {e.id}
               </div>
            </div>
          )) : (
            <div className="col-span-full py-20 text-center">
               <p className="text-neutral-400 font-bold italic">No se han registrado especialidades aún.</p>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-amber-950/30 backdrop-blur-md animate-fade-in" onClick={() => setShowModal(false)} />
          <div className="relative bg-white w-full max-w-lg rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300 border border-amber-100/20">
             <div className="px-8 py-8 bg-amber-600 flex items-center justify-between text-white">
                <div className="flex items-center gap-4">
                   <div className="p-3 bg-white/10 rounded-2xl">
                    <AcademicCapIcon className="w-6 h-6" />
                   </div>
                   <h3 className="text-2xl font-black tracking-tight">{editingEsp ? 'Modificar Especialidad' : 'Alta de Especialidad'}</h3>
                </div>
                <button onClick={() => setShowModal(false)} className="p-2 hover:bg-white/10 rounded-full transition-all"><XMarkIcon className="w-6 h-6" /></button>
             </div>

             <form onSubmit={handleSubmit(onSubmit)} className="p-10 space-y-8">
                <Input label="Nombre de la Especialidad" {...register('nombre')} error={errors.nombre?.message} placeholder="Ciruja General, Pediatría..." />
                
                <div className="space-y-3">
                   <label className="text-[10px] font-black text-neutral-400 uppercase tracking-widest px-2">Descripción del Servicio</label>
                   <textarea 
                      {...register('descripcion')}
                      className="w-full min-h-[120px] p-6 bg-neutral-50 rounded-2xl border-none ring-1 ring-neutral-200 focus:ring-2 focus:ring-amber-600 transition-all text-sm font-bold outline-none"
                      placeholder="Detalle los alcances de esta especialidad..."
                   />
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <Button variant="ghost" type="button" onClick={() => setShowModal(false)}>Cancelar</Button>
                  <Button variant="primary" type="submit" loading={isSubmitting} className="bg-amber-600 hover:bg-amber-700 px-10 shadow-amber-xl">
                    {editingEsp ? 'Guardar Cambios' : 'Registrar'}
                  </Button>
                </div>
             </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default GestionEspecialidades;
