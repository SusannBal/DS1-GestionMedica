import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { medicamentoService } from '@/services/medicamento';
import { loteService } from '@/services/lote';
import { useToast } from '@/contexts/ToastContext';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { 
  BriefcaseIcon, 
  PlusIcon,
  PencilSquareIcon,
  ArchiveBoxIcon,
  ExclamationTriangleIcon,
  BeakerIcon,
  CalendarDaysIcon,
  XMarkIcon,
  TrashIcon,
  TagIcon
} from '@heroicons/react/24/outline';

const schema = z.object({
  nombre: z.string().min(3, 'Mínimo 3 caracteres').max(100),
  presentacion: z.string().min(3, 'Ej: Tableta, Jarabe'),
  precioUnitario: z.string().min(1, 'Precio requerido'),
  stockMinimo: z.string().min(1, 'Stock mínimo requerido'),
  descripcion: z.string().optional(),
});

const loteSchema = z.object({
  codigoLote: z.string().min(3, 'Código de lote requerido'),
  fechaVencimiento: z.string().min(1, 'Fecha requerida'),
  cantidadInicial: z.string().min(1, 'Cantidad requerida'),
  precioCompra: z.string().min(1, 'Precio de compra requerido'),
});

const FarmaciaInventario = () => {
  const { showToast } = useToast();
  const [medicamentos, setMedicamentos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showLoteModal, setShowLoteModal] = useState(false);
  const [editingMed, setEditingMed] = useState(null);
  const [selectedMedForLote, setSelectedMedForLote] = useState(null);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema)
  });

  const { 
    register: registerLote, 
    handleSubmit: handleSubmitLote, 
    reset: resetLote, 
    formState: { errors: errorsLote, isSubmitting: isSubmittingLote } 
  } = useForm({
    resolver: zodResolver(loteSchema)
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await medicamentoService.getAll();
      setMedicamentos(data);
    } catch (err) {
      showToast('error', 'Error al cargar inventario');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenModal = (item = null) => {
    setEditingMed(item);
    if (item) {
      reset({
        nombre: item.nombre,
        descripcion: item.descripcion || '',
        presentacion: item.presentacion || '',
        precioUnitario: item.precioUnitario?.toString() || '0',
        stockMinimo: item.stockMinimo?.toString() || '10'
      });
    } else {
      reset({
        nombre: '',
        descripcion: '',
        presentacion: '',
        precioUnitario: '0',
        stockMinimo: '10'
      });
    }
    setShowModal(true);
  };

  const handleOpenLoteModal = (med) => {
    setSelectedMedForLote(med);
    resetLote({
        codigoLote: '',
        fechaVencimiento: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0],
        cantidadInicial: '100',
        precioCompra: '0'
    });
    setShowLoteModal(true);
  };

  const onSubmit = async (data) => {
    try {
      const payload = {
        ...data,
        precioUnitario: parseFloat(data.precioUnitario),
        stockMinimo: parseInt(data.stockMinimo)
      };

      if (editingMed) {
        await medicamentoService.update(editingMed.id, payload);
        showToast('success', 'Medicamento actualizado');
      } else {
        await medicamentoService.create(payload);
        showToast('success', 'Nuevo medicamento registrado');
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      showToast('error', 'Error al procesar inventario');
    }
  };

  const onSubmitLote = async (data) => {
    try {
      const payload = {
        medicamentoId: selectedMedForLote.id,
        codigoLote: data.codigoLote,
        fechaVencimiento: data.fechaVencimiento,
        cantidadInicial: parseInt(data.cantidadInicial),
        precioCompra: parseFloat(data.precioCompra),
        stockActual: parseInt(data.cantidadInicial)
      };

      await loteService.create(payload);
      showToast('success', 'Stock añadido correctamente');
      setShowLoteModal(false);
      fetchData();
    } catch (err) {
      showToast('error', 'Error al añadir stock');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar este producto?')) return;
    try {
      await medicamentoService.delete(id);
      showToast('success', 'Producto eliminado');
      fetchData();
    } catch (err) {
      showToast('error', 'Fallo al eliminar');
    }
  };

  return (
    <div className="space-y-10 animate-fade-in pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-neutral-800 flex items-center gap-4 tracking-tight">
             <div className="p-3 bg-indigo-600 text-white rounded-2xl shadow-premium">
                <BriefcaseIcon className="w-8 h-8" />
             </div>
             Control de Inventario Farmacéutico
          </h1>
          <p className="text-neutral-500 font-medium mt-1">Gestión de productos, stock crítico y presentaciones terapéuticas</p>
        </div>
        <Button variant="primary" icon={PlusIcon} onClick={() => handleOpenModal()} className="shadow-indigo-xl bg-indigo-600 hover:bg-indigo-700">
          Nuevo Medicamento
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-neutral-100 shadow-premium flex items-center gap-4">
              <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
                  <ArchiveBoxIcon className="w-6 h-6" />
              </div>
              <div>
                  <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest leading-none">Total Productos</p>
                  <p className="text-xl font-black text-neutral-800">{medicamentos.length}</p>
              </div>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-rose-100 shadow-premium flex items-center gap-4">
              <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center">
                  <ExclamationTriangleIcon className="w-6 h-6" />
              </div>
              <div>
                  <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest leading-none">Stock Crítico</p>
                  <p className="text-xl font-black text-rose-600">{medicamentos.filter(m => (m.stockActual || 0) <= (m.stockMinimo || 0)).length}</p>
              </div>
          </div>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-premium border border-neutral-100 overflow-hidden">
        <div className="overflow-x-auto">
           <table className="w-full text-left text-sm">
             <thead>
               <tr className="bg-neutral-50 text-neutral-400 font-black uppercase text-[10px] tracking-[0.2em] border-b border-neutral-100">
                 <th className="px-10 py-6">Medicamento / Presentación</th>
                 <th className="px-10 py-6">Stock Actual</th>
                 <th className="px-10 py-6">Precio Base</th>
                 <th className="px-10 py-6 text-right">Acciones</th>
               </tr>
             </thead>
             <tbody className="divide-y divide-neutral-50">
               {medicamentos.map(m => (
                 <tr key={m.id} className="hover:bg-neutral-50/50 transition-colors group">
                    <td className="px-10 py-6">
                       <div className="flex items-center gap-5">
                          <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center font-black">
                             <BeakerIcon className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="font-black text-neutral-800 tracking-tight text-base uppercase">{m.nombre}</p>
                            <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">{m.presentacion || 'N/A'}</p>
                          </div>
                       </div>
                    </td>
                    <td className="px-10 py-6">
                       <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${(m.stockActual || 0) <= (m.stockMinimo || 0) ? 'bg-rose-500 animate-pulse' : 'bg-emerald-500'}`} />
                          <span className={`text-sm font-black ${(m.stockActual || 0) <= (m.stockMinimo || 0) ? 'text-rose-600' : 'text-neutral-700'}`}>
                             {m.stockActual || 0} Unidades
                          </span>
                       </div>
                    </td>
                    <td className="px-10 py-6 font-black text-neutral-800">
                       Bs. {m.precioUnitario?.toFixed(2) || '0.00'}
                    </td>
                    <td className="px-10 py-6 text-right">
                       <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => handleOpenLoteModal(m)} className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all" title="Añadir Stock"><PlusIcon className="w-5 h-5" /></button>
                          <button onClick={() => handleOpenModal(m)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all" title="Editar"><PencilSquareIcon className="w-5 h-5" /></button>
                          <button onClick={() => handleDelete(m.id)} className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl transition-all" title="Eliminar"><TrashIcon className="w-5 h-5" /></button>
                       </div>
                    </td>
                 </tr>
               ))}
             </tbody>
           </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-neutral-900/60 backdrop-blur-md animate-fade-in" onClick={() => setShowModal(false)} />
          <div className="relative bg-white w-full max-w-xl rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300">
             <div className="px-8 py-8 bg-indigo-900 flex items-center justify-between text-white">
                <div className="flex items-center gap-4">
                   <PlusIcon className="w-8 h-8" />
                   <h3 className="text-2xl font-black tracking-tight">{editingMed ? 'Actualizar Producto' : 'Nuevo Medicamento'}</h3>
                </div>
                <button onClick={() => setShowModal(false)} className="p-2 hover:bg-white/10 rounded-full transition-all"><XMarkIcon className="w-6 h-6" /></button>
             </div>

             <form onSubmit={handleSubmit(onSubmit)} className="p-10 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <Input label="Nombre del Producto" {...register('nombre')} error={errors.nombre?.message} placeholder="Paracetamol, Amoxicilina..." />
                   <Input label="Presentación" {...register('presentacion')} error={errors.presentacion?.message} placeholder="Tab. 500mg, Fco 200ml..." />
                </div>
                
                <div className="grid grid-cols-2 gap-8">
                   <Input label="Precio Venta (Bs.)" type="number" step="0.01" {...register('precioUnitario')} error={errors.precioUnitario?.message} />
                   <Input label="Alerta Stock Mínimo" type="number" {...register('stockMinimo')} error={errors.stockMinimo?.message} />
                </div>

                <div className="space-y-3">
                   <label className="text-[10px] font-black text-neutral-400 uppercase tracking-widest px-2">Descripción Terapeútica</label>
                   <textarea 
                      {...register('descripcion')}
                      className="w-full min-h-[100px] p-6 bg-neutral-50 rounded-2xl border-none ring-1 ring-neutral-200 focus:ring-2 focus:ring-indigo-600 transition-all text-sm font-bold outline-none"
                      placeholder="Uso indicado, contraindicaciones básicas..."
                   />
                </div>

                <div className="flex justify-end gap-3 pt-4">
                   <Button variant="ghost" type="button" onClick={() => setShowModal(false)}>Cancelar</Button>
                   <Button variant="primary" type="submit" loading={isSubmitting} className="bg-indigo-600 hover:bg-indigo-700 px-10 shadow-indigo-xl">
                     {editingMed ? 'Guardar Cambios' : 'Registrar Producto'}
                   </Button>
                </div>
             </form>
          </div>
        </div>
      )}

      {showLoteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-neutral-900/60 backdrop-blur-md animate-fade-in" onClick={() => setShowLoteModal(false)} />
          <div className="relative bg-white w-full max-w-xl rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300">
             <div className="px-8 py-8 bg-emerald-900 flex items-center justify-between text-white">
                <div className="flex items-center gap-4">
                   <TagIcon className="w-8 h-8" />
                   <div>
                      <h3 className="text-2xl font-black tracking-tight text-white leading-none mb-1">Añadir Stock</h3>
                      <p className="text-[10px] font-black uppercase tracking-widest text-emerald-300">{selectedMedForLote?.nombre}</p>
                   </div>
                </div>
                <button onClick={() => setShowLoteModal(false)} className="p-2 hover:bg-white/10 rounded-full transition-all"><XMarkIcon className="w-6 h-6" /></button>
             </div>

             <form onSubmit={handleSubmitLote(onSubmitLote)} className="p-10 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <Input label="Código del Lote" {...registerLote('codigoLote')} error={errorsLote.codigoLote?.message} placeholder="LOT-2026-X" />
                   <Input label="Fecha Vencimiento" type="date" {...registerLote('fechaVencimiento')} error={errorsLote.fechaVencimiento?.message} />
                </div>
                
                <div className="grid grid-cols-2 gap-8">
                   <Input label="Cantidad a Ingresar" type="number" {...registerLote('cantidadInicial')} error={errorsLote.cantidadInicial?.message} />
                   <Input label="Costo de Compra (Bs.)" type="number" step="0.01" {...registerLote('precioCompra')} error={errorsLote.precioCompra?.message} />
                </div>

                <div className="flex justify-end gap-3 pt-4">
                   <Button variant="ghost" type="button" onClick={() => setShowLoteModal(false)}>Cancelar</Button>
                   <Button variant="primary" type="submit" loading={isSubmittingLote} className="bg-emerald-600 hover:bg-emerald-700 px-10 shadow-emerald-xl">
                     Registrar Ingreso
                   </Button>
                </div>
             </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default FarmaciaInventario;
