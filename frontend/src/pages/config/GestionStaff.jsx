import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { personalMedicoService } from '@/services/personalMedico';
import { personaService } from '@/services/persona';
import { especialidadService } from '@/services/especialidad';
import { useToast } from '@/contexts/ToastContext';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { 
  BuildingOfficeIcon, 
  UserGroupIcon, 
  IdentificationIcon,
  AcademicCapIcon,
  PencilSquareIcon,
  TrashIcon,
  PlusIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';

const schema = z.object({
  personaId: z.string().min(1, 'Debe seleccionar una persona'),
  numeroLicencia: z.string().min(3, 'Mínimo 3 caracteres').max(50),
  aniosExperiencia: z.string().min(1, 'Obligatorio'),
  horario: z.string().min(5, 'Especifique el turno'),
  especialidadId: z.string().optional(),
});

const GestionStaff = () => {
  const { showToast } = useToast();
  const [staff, setStaff] = useState([]);
  const [personas, setPersonas] = useState([]);
  const [especialidades, setEspecialidades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema)
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [pms, ps, es] = await Promise.all([
        personalMedicoService.getAll(),
        personaService.getAll(),
        especialidadService.getAll()
      ]);
      setStaff(pms);
      setPersonas(ps);
      setEspecialidades(es);
    } catch (err) {
      showToast('error', 'Error al sincronizar con el personal');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenModal = (item = null) => {
    setEditingStaff(item);
    if (item) {
      reset({
        personaId: item.personaId?.toString() || '',
        numeroLicencia: item.numeroLicencia || '',
        aniosExperiencia: item.aniosExperiencia?.toString() || '0',
        horario: item.horario || '',
        especialidadId: item.medicoEspecialidades?.[0]?.especialidadId?.toString() || ''
      });
    } else {
      reset({
        personaId: '',
        numeroLicencia: '',
        aniosExperiencia: '0',
        horario: '',
        especialidadId: ''
      });
    }
    setShowModal(true);
  };

  const onSubmit = async (data) => {
    try {
      const payload = {
        personaId: parseInt(data.personaId),
        numeroLicencia: data.numeroLicencia,
        aniosExperiencia: parseInt(data.aniosExperiencia),
        horario: data.horario
      };

      if (editingStaff) {
        await personalMedicoService.update(editingStaff.id, payload);
        showToast('success', 'Perfil profesional actualizado');
      } else {
        const newMedico = await personalMedicoService.create(payload);
        // If the user selected an initial specialty (not in schema yet but logic-wise)
        if (data.especialidadId) {
            await personalMedicoService.assignEspecialidad(editingStaff ? editingStaff.id : newMedico.id, parseInt(data.especialidadId));
        }
        showToast('success', 'Personal médico registrado con éxito');
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      showToast('error', 'Fallo al procesar: ' + (err.response?.data || err.message));
    }
  };

  return (
    <div className="space-y-10 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-neutral-800 flex items-center gap-4 tracking-tight">
             <div className="p-3 bg-primary-900 text-white rounded-2xl shadow-premium">
                <BuildingOfficeIcon className="w-8 h-8" />
             </div>
             Dirección de Talento Humano Médico
          </h1>
          <p className="text-neutral-500 font-medium mt-1">Gestión administrativa de facultativos y personal de enfermería</p>
        </div>
        <Button variant="primary" icon={PlusIcon} onClick={() => handleOpenModal()} className="shadow-primary-xl">
          Registrar Personal
        </Button>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-premium border border-neutral-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-neutral-50 text-neutral-400 font-black uppercase text-[10px] tracking-[0.2em] border-b border-neutral-100">
                <th className="px-10 py-6">Doctor / Especialista</th>
                <th className="px-10 py-6">Matrícula Prof.</th>
                <th className="px-10 py-6">Turno Asignado</th>
                <th className="px-10 py-6 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-50">
              {staff.length > 0 ? staff.map((m) => (
                <tr key={m.id} className="hover:bg-neutral-50/50 transition-colors group">
                  <td className="px-10 py-6">
                    <div className="flex items-center gap-5">
                      <div className="w-12 h-12 rounded-2xl bg-primary-100 text-primary-800 flex items-center justify-center font-black text-lg">
                        {m.persona?.nombre?.[0] || 'M'}
                      </div>
                      <div>
                        <p className="font-black text-neutral-800 tracking-tight text-base">
                          {m.persona ? `${m.persona.nombre} ${m.persona.apellido}` : 'Desconocido'}
                        </p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {m.medicoEspecialidades?.length > 0 ? (
                            m.medicoEspecialidades.map(me => (
                              <span key={me.id} className="text-[9px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full font-black uppercase border border-indigo-100">
                                {me.especialidad?.nombre}
                              </span>
                            ))
                          ) : (
                            <span className="text-[9px] text-neutral-400 font-bold italic">Sin especialidad</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-10 py-6">
                    <div className="flex items-center gap-2">
                       <IdentificationIcon className="w-4 h-4 text-neutral-400" />
                       <span className="font-black text-neutral-600 tracking-wider">#{m.numeroLicencia || 'N/A'}</span>
                    </div>
                  </td>
                  <td className="px-10 py-6 font-bold text-neutral-500">
                    <span className="px-3 py-1 rounded-lg bg-neutral-100 border border-neutral-200 text-[10px] uppercase">
                        {m.horario || 'Sin horario'}
                    </span>
                  </td>
                  <td className="px-10 py-6 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => handleOpenModal(m)} className="p-2 text-primary-600 hover:bg-primary-50 rounded-xl transition-all"><PencilSquareIcon className="w-5 h-5" /></button>
                      <button className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl transition-all"><TrashIcon className="w-5 h-5" /></button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                   <td colSpan="4" className="px-10 py-20 text-center">
                      <UserGroupIcon className="w-16 h-16 text-neutral-100 mx-auto mb-4" />
                      <p className="text-neutral-400 font-bold italic">No se ha registrado personal clínico aún.</p>
                   </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-primary-950/40 backdrop-blur-md animate-fade-in" onClick={() => setShowModal(false)} />
          <div className="relative bg-white w-full max-w-xl rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300">
             <div className="px-8 py-8 bg-primary-900 flex items-center justify-between text-white">
                <div className="flex items-center gap-4">
                   <div className="p-3 bg-white/10 rounded-2xl">
                    <AcademicCapIcon className="w-6 h-6" />
                   </div>
                   <h3 className="text-2xl font-black tracking-tight">{editingStaff ? 'Actualizar Credenciales' : 'Registro de Facultativo'}</h3>
                </div>
                <button onClick={() => setShowModal(false)} className="p-2 hover:bg-white/10 rounded-full transition-all"><XMarkIcon className="w-6 h-6" /></button>
             </div>

             <form onSubmit={handleSubmit(onSubmit)} className="p-10 space-y-8">
                <div className="space-y-3">
                   <label className="text-[10px] font-black text-neutral-400 uppercase tracking-widest px-2">Vincular Persona Existente</label>
                   <select 
                      {...register('personaId')}
                      className="w-full h-14 px-6 bg-neutral-50 rounded-2xl border-none ring-1 ring-neutral-200 focus:ring-2 focus:ring-primary-800 transition-all text-sm font-bold"
                   >
                     <option value="">Seleccione al profesional...</option>
                     {personas.map(p => (
                       <option key={p.id} value={p.id}>{p.ci} - {p.nombre} {p.apellido}</option>
                     ))}
                   </select>
                   {errors.personaId && <p className="text-[10px] text-error font-black px-2">{errors.personaId.message}</p>}
                </div>

                 <div className="grid grid-cols-2 gap-8">
                    <Input label="Matrícula Profesional" {...register('numeroLicencia')} error={errors.numeroLicencia?.message} placeholder="MAT-123456" />
                    <Input label="Años de Experiencia" type="number" {...register('aniosExperiencia')} error={errors.aniosExperiencia?.message} placeholder="5" />
                 </div>

                 <div className="space-y-3">
                    <label className="text-[10px] font-black text-neutral-400 uppercase tracking-widest px-2">Especialidad Principal</label>
                    <select 
                       {...register('especialidadId')}
                       className="w-full h-14 px-6 bg-neutral-50 rounded-2xl border-none ring-1 ring-neutral-200 focus:ring-2 focus:ring-primary-800 transition-all text-sm font-bold"
                    >
                      <option value="">Seleccione una especialidad...</option>
                      {especialidades.map(e => (
                        <option key={e.id} value={e.id}>{e.nombre}</option>
                      ))}
                    </select>
                 </div>

                 <div className="space-y-3">
                    <label className="text-[10px] font-black text-neutral-400 uppercase tracking-widest px-2">Turno y Disponibilidad</label>
                    <textarea 
                       {...register('horario')}
                       className="w-full min-h-[100px] p-6 bg-neutral-50 rounded-2xl border-none ring-1 ring-neutral-200 focus:ring-2 focus:ring-primary-800 transition-all text-sm font-bold"
                       placeholder="Mañana: 08:00 - 12:00, Tarde: 14:00 - 18:00"
                    />
                 </div>

                <div className="flex justify-end gap-3 pt-4">
                  <Button variant="ghost" type="button" onClick={() => setShowModal(false)}>Cancelar</Button>
                  <Button variant="primary" type="submit" loading={isSubmitting} className="px-10 shadow-primary-xl">
                    {editingStaff ? 'Actualizar' : 'Guardar Datos'}
                  </Button>
                </div>
             </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default GestionStaff;
