import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { triajeService } from '@/services/triaje';
import { useToast } from '@/contexts/ToastContext';
import { useAuth } from '@/hooks/useAuth';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { 
  HeartIcon, 
  ArrowsPointingInIcon, 
  BeakerIcon,
  ExclamationCircleIcon,
  CheckCircleIcon,
  UserIcon
} from '@heroicons/react/24/outline';

const schema = z.object({
  pacienteId: z.number().min(1, 'Paciente es obligatorio'),
  consultaId: z.number().optional(),
  peso: z.string().min(1, 'Peso es obligatorio'),
  talla: z.string().min(1, 'Talla es obligatoria'),
  presionArterial: z.string().regex(/^\d{2,3}\/\d{2,3}$/, 'Formato inválido (ej: 120/80)'),
  pulso: z.string().min(1, 'Pulso es obligatorio'),
  saturacion: z.string().min(1, 'Saturación es obligatoria'),
  temperatura: z.string().optional(),
  frecuenciaRespiratoria: z.string().optional(),
  observaciones: z.string().optional(),
});

const RegistroTriaje = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();
  
  const [pacienteId, setPacienteId] = useState(Number(searchParams.get('pacienteId')) || location.state?.pacienteId || 0);
  const [consultaId, setConsultaId] = useState(Number(searchParams.get('consultaId')) || location.state?.consultaId || 0);
  const [pacienteNombre, setPacienteNombre] = useState(searchParams.get('nombre') || location.state?.pacienteNombre || 'Paciente Registrado');

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      pacienteId: pacienteId,
      consultaId: consultaId,
    }
  });

  const onSubmit = async (data) => {
    try {
      // Hardening against NaN and ensuring correct numeric types
      const pesoValue = parseFloat(data.peso) || 0;
      let tallaValue = parseFloat(data.talla) || 0;
      
      // AUTO-NORMALIZATION: If user enters 1.70 (meters) instead of 170 (cm)
      if (tallaValue > 0 && tallaValue < 3) {
        tallaValue = tallaValue * 100;
      }

      const pulsoValue = parseInt(data.pulso) || 0;
      const tempValue  = parseFloat(data.temperatura) || 36.5;

      // Calculate IMC safely
      let imcComputed = tallaValue > 0 ? (pesoValue / ((tallaValue / 100) * (tallaValue / 100))) : 0;
      
      // CLAMP IMC: decimal(5,2) in DB only supports up to 999.99
      if (imcComputed > 999.99) imcComputed = 999.99;

      const payload = {
        consultaId: Number(data.consultaId) || consultaId || 0,
        pacienteId: Number(data.pacienteId) || pacienteId || 0,
        personalMedicoId: Number(user?.medicoId) || 0, 
        presion: data.presionArterial || "0/0",
        peso: pesoValue,
        talla: tallaValue,
        IMC: parseFloat(imcComputed.toFixed(2)) || 0,
        saturacion: data.saturacion || "0%",
        frecuenciaCardiaca: pulsoValue,
        temperatura: tempValue,
        observaciones: data.observaciones || "Ingresa a triaje normal",
        fechaHora: new Date().toISOString()
      };

      await triajeService.create(payload);
      showToast('success', 'Signos registrados correctamente');
      navigate('/agenda');
    } catch (err) {
      showToast('error', 'Fallo al guardar: ' + (err.response?.data || err.message));
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10 animate-fade-in pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-neutral-800 flex items-center gap-4 tracking-tight">
             <div className="p-3 bg-rose-100 rounded-2xl text-rose-600">
                <HeartIcon className="w-10 h-10" />
             </div>
             Registro de Signos Vitales
          </h1>
          <p className="text-neutral-500 font-medium mt-1">Control preliminar y triaje clínico institucional</p>
        </div>
        {!pacienteId ? (
          <div className="px-6 py-3 bg-amber-50 text-amber-700 rounded-2xl border border-amber-200 flex items-center gap-3 animate-pulse">
            <ExclamationCircleIcon className="w-6 h-6" />
            <span className="text-xs font-black uppercase tracking-widest">Paciente No Seleccionado</span>
          </div>
        ) : (
          <div className="px-6 py-3 bg-emerald-50 text-emerald-700 rounded-2xl border border-emerald-200 flex items-center gap-3">
            <CheckCircleIcon className="w-6 h-6" />
            <div>
                <p className="text-[10px] font-black uppercase tracking-widest leading-none">Paciente Listo</p>
                <p className="text-sm font-black">{pacienteNombre}</p>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-10 rounded-[2.5rem] shadow-premium border border-neutral-100 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 text-neutral-50 opacity-10 group-hover:opacity-30 transition-opacity">
                <ArrowsPointingInIcon className="w-32 h-32" />
            </div>
            <h2 className="text-lg font-black text-neutral-800 mb-8 flex items-center gap-3 tracking-tight">
              Signos Vitales Mandatorios
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
              <Input label="Peso Corporal (kg)" {...register('peso')} error={errors.peso?.message} placeholder="70.5" />
              <Input label="Talla / Altura (cm)" {...register('talla')} error={errors.talla?.message} placeholder="175" />
              <Input label="Presión Arterial" {...register('presionArterial')} error={errors.presionArterial?.message} placeholder="120/80" />
              <Input label="Frecuencia Cardiaca (bpm)" {...register('pulso')} error={errors.pulso?.message} placeholder="80" />
              <Input label="Saturación O2 (%)" {...register('saturacion')} error={errors.saturacion?.message} placeholder="98" />
              <Input label="Temperatura (°C)" {...register('temperatura')} error={errors.temperatura?.message} placeholder="36.5" />
            </div>
          </div>

          <div className="bg-white p-10 rounded-[2.5rem] shadow-premium border border-neutral-100">
             <h2 className="text-lg font-black text-neutral-800 mb-6 flex items-center gap-3 tracking-tight">
              Observaciones del Enfermero/a
            </h2>
            <textarea 
              {...register('observaciones')} 
              placeholder="Describa el estado general del paciente, alergias aparentes o malestar agudo..."
              className="w-full min-h-[150px] p-6 rounded-3xl bg-neutral-50 ring-1 ring-neutral-200 focus:ring-4 focus:ring-primary-800/10 focus:bg-white outline-none transition-all text-sm font-medium leading-relaxed"
            />
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-primary-900 p-10 rounded-[2.5rem] shadow-2xl text-white relative overflow-hidden group">
            <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/5 rounded-full blur-3xl"></div>
            <h3 className="text-xl font-black mb-6 tracking-tight">Finalizar Registro</h3>
            <p className="text-primary-100/70 text-sm mb-10 leading-relaxed font-medium capitalize">
              Valide los rangos antes de consolidar. Los datos fuera de la norma alertarán automáticamente al médico tratante.
            </p>
            <div className="space-y-3">
                <Button 
                  variant="primary" 
                  className="w-full !bg-white !text-primary-900 border-none hover:shadow-xl hover:scale-[1.02] transform transition-all font-black py-4 rounded-2xl" 
                  type="submit" 
                  loading={isSubmitting}
                  disabled={!pacienteId}
                >
                  Confirmar Triaje
                </Button>
                <Button 
                  variant="ghost" 
                  className="w-full text-white/40 hover:text-white" 
                  type="button" 
                  onClick={() => navigate(-1)}
                >
                  Regresar
                </Button>
            </div>
          </div>

          <div className="bg-rose-50 p-8 rounded-[2rem] border border-rose-100 text-rose-800">
            <div className="flex items-center gap-3 font-black text-xs uppercase tracking-widest mb-3">
                <ExclamationCircleIcon className="w-5 h-5" /> Alerta de Rango
            </div>
            <p className="text-xs font-medium leading-relaxed opacity-80">
                Pacientes con Saturación de Oxígeno inferior al 90% deben pasar a Box de Estabilización inmediatamente.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
};

export default RegistroTriaje;
