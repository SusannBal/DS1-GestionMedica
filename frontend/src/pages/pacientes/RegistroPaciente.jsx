import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useNavigate } from 'react-router-dom';
import { pacienteService } from '@/services/paciente';
import { useToast } from '@/contexts/ToastContext';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { 
  UserPlusIcon, 
  MapPinIcon, 
  PhoneIcon, 
  IdentificationIcon,
  HeartIcon,
  ExclamationTriangleIcon,
  ShieldCheckIcon
} from '@heroicons/react/24/outline';

const schema = z.object({
  // Persona Fields
  nombre: z.string().min(2).max(100, 'Máximo 100 caracteres'),
  apellido: z.string().min(2).max(100, 'Máximo 100 caracteres'),
  ci: z.string().min(5).max(13, 'CI demasiado largo'),
  fechaNac: z.string().min(1, 'Fecha de nacimiento requerida'),
  lugarNacimiento: z.string().min(2).max(100, 'Máximo 100 caracteres'),
  genero: z.string().max(20).optional(),
  direccion: z.string().min(5).max(100, 'Máximo 100 caracteres'),
  telefono: z.string().min(7).max(12, 'Máximo 12 caracteres'),
  email: z.string().max(100).email('Email inválido').optional().or(z.literal('')),
  
  // Paciente Fields
  tipoSangre: z.string().max(5).min(1, 'Tipo de sangre requerido'),
  alergias: z.string().max(500).optional(),
  antecedentes: z.string().max(1000).optional(),
  contactoEmergenciaNombre: z.string().max(100).min(2, 'Nombre de contacto requerido'),
  contactoEmergenciaTelefono: z.string().max(20).min(7, 'Teléfono de contacto requerido'),
});

const RegistroPaciente = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      genero: 'Masculino',
      tipoSangre: 'O+',
    }
  });

  const onSubmit = async (data) => {
    try {
      const payload = {
        persona: {
          nombre: data.nombre,
          apellido: data.apellido,
          ci: data.ci,
          fechaNac: data.fechaNac,
          lugarNacimiento: data.lugarNacimiento,
          direccion: data.direccion,
          telefono: data.telefono,
          email: data.email,
          genero: data.genero
        },
        tipoSangre: data.tipoSangre,
        alergias: data.alergias,
        antecedentes: data.antecedentes,
        contactoEmergenciaNombre: data.contactoEmergenciaNombre,
        contactoEmergenciaTelefono: data.contactoEmergenciaTelefono
      };

      await pacienteService.create(payload);
      showToast('success', 'Paciente registrado exitosamente en el sistema.');
      navigate('/pacientes');
    } catch (err) {
      showToast('error', 'Error al registrar paciente: ' + (err.response?.data || err.message));
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-10 pb-24">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-neutral-800 flex items-center gap-4">
            <div className="p-3 bg-primary-100 rounded-2xl text-primary-900">
                <UserPlusIcon className="w-8 h-8" />
            </div>
            Admisión de Nuevo Paciente
          </h1>
          <p className="text-neutral-500 font-medium mt-2">Registro clínico integral de 14 campos obligatorios</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
          {/* Datos Personales */}
          <div className="bg-white p-10 rounded-[2.5rem] shadow-premium border border-neutral-100">
            <h2 className="text-lg font-black text-neutral-800 mb-8 flex items-center gap-3">
              <IdentificationIcon className="w-6 h-6 text-primary-600" />
              Identificación y Datos Personales
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input label="Nombres" {...register('nombre')} error={errors.nombre?.message} />
              <Input label="Apellidos" {...register('apellido')} error={errors.apellido?.message} />
              <Input label="Cédula de Identidad (CI)" {...register('ci')} error={errors.ci?.message} />
              <Input label="Fecha de Nacimiento" type="date" {...register('fechaNac')} error={errors.fechaNac?.message} />
              <Input label="Lugar de Nacimiento" {...register('lugarNacimiento')} error={errors.lugarNacimiento?.message} />
              
              <div className="space-y-2">
                <label className="text-xs font-black text-neutral-500 uppercase tracking-widest px-1">Género</label>
                <select 
                  {...register('genero')}
                  className="w-full h-12 px-5 rounded-2xl bg-neutral-50 border border-neutral-200 focus:ring-4 focus:ring-primary-100 focus:border-primary-800 outline-none transition-all text-sm font-bold"
                >
                  <option value="Masculino">Masculino</option>
                  <option value="Femenino">Femenino</option>
                  <option value="Otro">Otro / Prefiero no decir</option>
                </select>
              </div>
            </div>
          </div>

          {/* Contacto */}
          <div className="bg-white p-10 rounded-[2.5rem] shadow-premium border border-neutral-100">
            <h2 className="text-lg font-black text-neutral-800 mb-8 flex items-center gap-3">
              <MapPinIcon className="w-6 h-6 text-primary-600" />
              Información de Contacto
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input label="Dirección de Domicilio" {...register('direccion')} error={errors.direccion?.message} />
              <Input label="Teléfono / Celular" {...register('telefono')} error={errors.telefono?.message} />
              <div className="md:col-span-2">
                <Input label="Correo Electrónico (Opcional)" type="email" {...register('email')} error={errors.email?.message} />
              </div>
            </div>
          </div>

          {/* Clinica */}
          <div className="bg-white p-10 rounded-[2.5rem] shadow-premium border border-neutral-100">
            <h2 className="text-lg font-black text-neutral-800 mb-8 flex items-center gap-3">
              <HeartIcon className="w-6 h-6 text-rose-600" />
              Perfil Clínico Inicial
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="space-y-2">
                <label className="text-xs font-black text-neutral-500 uppercase tracking-widest px-1">Grupo Sanguíneo</label>
                <select 
                  {...register('tipoSangre')}
                  className="w-full h-12 px-5 rounded-2xl bg-rose-50 border border-rose-100 focus:ring-4 focus:ring-rose-100 focus:border-rose-600 outline-none transition-all text-sm font-bold text-rose-900"
                >
                  {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-2">
                <Input label="Alergias Conocidas" {...register('alergias')} placeholder="Ej: Penicilina, Nueces, ninguno..." />
              </div>
              <div className="md:col-span-2">
                <label className="text-xs font-black text-neutral-500 uppercase tracking-widest block mb-2 px-1">Antecedentes Médicos / Familiares</label>
                <textarea 
                   {...register('antecedentes')}
                   className="w-full min-h-[100px] p-5 rounded-2xl bg-neutral-50 border border-neutral-200 outline-none focus:ring-4 focus:ring-primary-100 text-sm font-medium"
                   placeholder="Diabetes, Hipertensión, Cirugías previas..."
                />
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Actions */}
        <div className="space-y-8">
           <div className="bg-white p-10 rounded-[2.5rem] shadow-premium border border-neutral-100">
            <h2 className="text-lg font-black text-neutral-800 mb-6 flex items-center gap-3">
              <PhoneIcon className="w-6 h-6 text-amber-600" />
              Emergencia
            </h2>
            <div className="space-y-5">
              <Input label="Nombre de Contacto" {...register('contactoEmergenciaNombre')} error={errors.contactoEmergenciaNombre?.message} />
              <Input label="Teléfono de Emergencia" {...register('contactoEmergenciaTelefono')} error={errors.contactoEmergenciaTelefono?.message} />
            </div>
          </div>

          <div className="bg-primary-900 p-8 rounded-[2.5rem] shadow-2xl text-white relative overflow-hidden group">
            <div className="absolute -right-5 -bottom-5 w-32 h-32 bg-white/5 rounded-full blur-2xl"></div>
            <h3 className="text-xl font-black mb-4 flex items-center gap-2">
               <ShieldCheckIcon className="w-8 h-8 text-emerald-400" />
               Listo para Alta
            </h3>
            <p className="text-primary-100/60 text-xs mb-8 leading-relaxed font-medium">
              Al confirmar, el paciente será habilitado para su primera consulta y triaje en enfermería.
            </p>
            <Button 
              type="submit" 
              variant="primary" 
              className="w-full !bg-white !text-primary-900 border-none py-4 text-lg font-black transform active:scale-95 transition-all"
              loading={isSubmitting}
            >
              Registrar Paciente
            </Button>
          </div>

          <div className="bg-amber-50 p-6 rounded-3xl border border-amber-200 flex gap-4">
             <ExclamationTriangleIcon className="w-6 h-6 text-amber-600 shrink-0" />
             <p className="text-[11px] text-amber-800 leading-relaxed font-medium italic">
                Verifique que los datos del CI y el Grupo Sanguíneo sean correctos antes de proceder. Estos datos son críticos para la seguridad del paciente.
             </p>
          </div>
        </div>
      </form>
    </div>
  );
};

export default RegistroPaciente;
