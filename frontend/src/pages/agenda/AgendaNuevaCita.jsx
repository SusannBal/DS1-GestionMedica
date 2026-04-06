import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { pacienteService } from '@/services/paciente';
import { personalMedicoService } from '@/services/personalMedico';
import { agendaService } from '@/services/agenda';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/contexts/ToastContext';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { XMarkIcon, CalendarDaysIcon } from '@heroicons/react/24/outline';

const schema = z.object({
  pacienteId: z.string().min(1, 'Debe seleccionar un paciente'),
  personalMedicoId: z.string().min(1, 'Debe seleccionar un médico'),
  fechaHora: z.string().min(1, 'La fecha y hora son obligatorias'),
  precio: z.number().min(0, 'El precio no puede ser negativo')
});

const AgendaNuevaCita = ({ onClose, onSuccess }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  
  const [pacientes, setPacientes] = useState([]);
  const [medicos, setMedicos] = useState([]);
  const [loadingInitial, setLoadingInitial] = useState(true);

  const { register, handleSubmit, formState: { errors, isSubmitting }, setValue } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      precio: 50.0, // Default price
      pacienteId: new URLSearchParams(window.location.search).get('pacienteId') || ''
    }
  });

  useEffect(() => {
    const pId = new URLSearchParams(window.location.search).get('pacienteId');
    if (pId) {
        setValue('pacienteId', pId);
    }
  }, [setValue]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pacientesData, medicosData] = await Promise.all([
          pacienteService.getAll(),
          personalMedicoService.getAll()
        ]);
        setPacientes(pacientesData);
        setMedicos(medicosData);
      } catch (err) {
        showToast('error', 'Error al cargar datos necesarios (Pacientes/Médicos)');
      } finally {
        setLoadingInitial(false);
      }
    };
    fetchData();
  }, []);

  const onSubmit = async (data) => {
    try {
      // auth.js guarda el id del usuario como `id`, no `usuarioId`
      if (!user?.id) {
        showToast('error', 'Error: Usuario no identificado. Vuelve a iniciar sesión.');
        return;
      }

      const payload = {
        pacienteId: parseInt(data.pacienteId),
        personalMedicoId: parseInt(data.personalMedicoId),
        usuarioId: user.id,
        fechaHora: new Date(data.fechaHora).toISOString(),
        estado: 'Pendiente',
        precio: parseFloat(data.precio)
      };

      await agendaService.create(payload);
      showToast('success', 'Cita programada correctamente');
      onSuccess();
    } catch (err) {
      showToast('error', 'Error al programar la cita: ' + (err.response?.data || err.message));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-neutral-900/50 backdrop-blur-sm" onClick={onClose} />
      
      {/* Modal */}
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden animate-fade-in-up">
        {/* Header */}
        <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between bg-neutral-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center text-primary-800">
              <CalendarDaysIcon className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-black text-neutral-800">Programar Nueva Cita</h2>
          </div>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white border border-neutral-200 flex items-center justify-center text-neutral-500 hover:bg-neutral-50 hover:text-neutral-800 transition-colors"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        {loadingInitial ? (
          <div className="p-12 text-center text-neutral-400 font-medium">
            Cargando expedientes y personal médico...
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
            
            <div className="space-y-2">
              <label className="text-xs font-black text-neutral-500 uppercase tracking-widest px-1">Paciente</label>
              <select 
                {...register('pacienteId')}
                className="w-full h-12 px-5 rounded-2xl bg-neutral-50 border border-neutral-200 focus:ring-4 focus:ring-primary-100 focus:border-primary-800 outline-none transition-all text-sm font-bold disabled:opacity-50"
              >
                <option value="">Seleccione un paciente...</option>
                {pacientes.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.persona?.ci} - {p.persona?.nombre} {p.persona?.apellido}
                  </option>
                ))}
              </select>
              {errors.pacienteId && <span className="text-red-500 text-xs px-1">{errors.pacienteId.message}</span>}
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-neutral-500 uppercase tracking-widest px-1">Personal Médico</label>
              <select 
                {...register('personalMedicoId')}
                className="w-full h-12 px-5 rounded-2xl bg-neutral-50 border border-neutral-200 focus:ring-4 focus:ring-primary-100 focus:border-primary-800 outline-none transition-all text-sm font-bold disabled:opacity-50"
              >
                <option value="">Seleccione un doctor...</option>
                {medicos.map(m => (
                  <option key={m.id} value={m.id}>
                    Dr(a). {m.persona?.nombre} {m.persona?.apellido} ({m.especialidadPrincipal || 'Medicina General'})
                  </option>
                ))}
              </select>
              {errors.personalMedicoId && <span className="text-red-500 text-xs px-1">{errors.personalMedicoId.message}</span>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-black text-neutral-500 uppercase tracking-widest px-1">Fecha y Hora</label>
                <input 
                  type="datetime-local"
                  {...register('fechaHora')}
                  className="w-full h-12 px-5 rounded-2xl bg-neutral-50 border border-neutral-200 focus:ring-4 focus:ring-primary-100 focus:border-primary-800 outline-none transition-all text-sm font-bold"
                />
                {errors.fechaHora && <span className="text-red-500 text-xs px-1">{errors.fechaHora.message}</span>}
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black text-neutral-500 uppercase tracking-widest px-1">Precio (Bs)</label>
                <input 
                  type="number"
                  step="0.01"
                  {...register('precio', { valueAsNumber: true })}
                  className="w-full h-12 px-5 rounded-2xl bg-neutral-50 border border-neutral-200 focus:ring-4 focus:ring-primary-100 focus:border-primary-800 outline-none transition-all text-sm font-bold"
                />
                {errors.precio && <span className="text-red-500 text-xs px-1">{errors.precio.message}</span>}
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-100 flex justify-end gap-3">
              <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
              <Button type="submit" variant="primary" loading={isSubmitting}>
                Agendar Cita
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default AgendaNuevaCita;
