import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { usuarioService } from '@/services/usuario';
import { personaService } from '@/services/persona';
import { useToast } from '@/contexts/ToastContext';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { 
  UsersIcon, 
  UserPlusIcon, 
  PencilSquareIcon, 
  TrashIcon,
  ShieldCheckIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';

const schema = z.object({
  personaId: z.string().min(1, 'Debe seleccionar una persona'),
  username: z.string().min(3, 'Mínimo 3 caracteres').max(50),
  email: z.string().email('Email inválido').max(70),
  password: z.string().min(4, 'Mínimo 4 caracteres').max(50).optional().or(z.literal('')),
  rolId: z.string().min(1, 'Debe seleccionar un rol'),
  accesoFinanzas: z.boolean().default(false)
});

const GestionUsuarios = () => {
  const { showToast } = useToast();
  const [usuarios, setUsuarios] = useState([]);
  const [personas, setPersonas] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting }, setValue } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      accesoFinanzas: false
    }
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [u, r, p] = await Promise.all([
        usuarioService.getAll(),
        usuarioService.getRoles(),
        personaService.getAll()
      ]);
      setUsuarios(u);
      setRoles(r);
      setPersonas(p);
    } catch (err) {
      showToast('error', 'Error al cargar datos del sistema');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenModal = (user = null) => {
    setEditingUser(user);
    if (user) {
      reset({
        personaId: user.personaId?.toString() || '',
        username: user.username,
        email: user.email,
        password: '', // Don't show password
        rolId: user.rolId?.toString() || '',
        accesoFinanzas: user.accesoFinanzas || false
      });
    } else {
      reset({
        personaId: '',
        username: '',
        email: '',
        password: '',
        rolId: '',
        accesoFinanzas: false
      });
    }
    setShowModal(true);
  };

  const onSubmit = async (data) => {
    try {
      const usuarioPayload = {
        personaId: parseInt(data.personaId),
        username: data.username,
        email: data.email,
        password: data.password || '123456', // Default password if empty
        accesoFinanzas: data.accesoFinanzas
      };

      let userId = editingUser?.id;

      if (editingUser) {
        await usuarioService.update(editingUser.id, usuarioPayload);
        showToast('success', 'Usuario actualizado');
      } else {
        const newUser = await usuarioService.create(usuarioPayload);
        // Depending on API response, we might need the ID
        // For now assume we need to fetch all again or handle role assignment
        userId = newUser?.id;
      }

      // Role Assignment
      if (data.rolId) {
        // If editing, we might need to remove old roles first or api handles it
        // The service has assignRole(usuarioId, rolId)
        // If the backend returns all users with roles, we are good.
        // Assuming we need to assign the role explicitly
        const currentUsers = await usuarioService.getAll();
        const targetUser = editingUser ? editingUser : currentUsers.find(u => u.username === data.username);
        if (targetUser) {
          await usuarioService.assignRole(targetUser.id, parseInt(data.rolId));
        }
      }

      setShowModal(false);
      fetchData();
    } catch (err) {
      showToast('error', 'Fallo al guardar usuario: ' + (err.response?.data || err.message));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar este usuario definitivamente?')) return;
    try {
      await usuarioService.delete(id);
      showToast('success', 'Usuario eliminado');
      fetchData();
    } catch (err) {
      showToast('error', 'Fallo al eliminar');
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
           <h1 className="text-2xl font-black text-neutral-800 flex items-center gap-3 tracking-tight">
            <UsersIcon className="w-8 h-8 text-primary-800" />
            Gestión de Usuarios y Accesos
          </h1>
          <p className="text-neutral-500 text-sm font-medium">Control de personal administrativo y médico</p>
        </div>
        <Button variant="primary" icon={UserPlusIcon} onClick={() => handleOpenModal()}>
          Nuevo Usuario
        </Button>
      </div>

      <div className="bg-white rounded-[2rem] shadow-card border border-neutral-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-neutral-50 text-neutral-400 font-bold uppercase text-[10px] tracking-[0.2em] border-b border-neutral-100">
                <th className="px-8 py-5">Usuario / Identidad</th>
                <th className="px-8 py-5">Email</th>
                <th className="px-8 py-5">Rol Principal</th>
                <th className="px-8 py-5">Finanzas</th>
                <th className="px-4 py-5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-50">
              {usuarios.length > 0 ? usuarios.map((u) => (
                <tr key={u.id} className="hover:bg-neutral-50/50 transition-colors">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-primary-100 text-primary-800 flex items-center justify-center font-black">
                        {u.username?.[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-black text-neutral-800 tracking-tight">
                          {u.persona ? `${u.persona.nombre} ${u.persona.apellido}` : u.username}
                        </p>
                        <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">
                          @{u.username} • CI: {u.persona?.ci || 'N/A'}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6 font-medium text-neutral-600">
                    {u.email}
                  </td>
                  <td className="px-8 py-6">
                    <span className="px-3 py-1 rounded-full bg-primary-50 text-primary-700 text-[10px] font-black uppercase tracking-widest border border-primary-100">
                      {u.usuarioRoles?.[0]?.rol?.nombre || u.usuarioRoles?.[0]?.rolNombre || 'SIN ROL'}
                    </span>
                  </td>
                  <td className="px-8 py-6">
                    {u.accesoFinanzas ? (
                      <div className="flex items-center gap-2 text-emerald-600">
                         <ShieldCheckIcon className="w-4 h-4" />
                         <span className="text-[10px] font-black uppercase">Autorizado</span>
                      </div>
                    ) : (
                      <span className="text-[10px] font-black text-neutral-300 uppercase">Restringido</span>
                    )}
                  </td>
                  <td className="px-4 py-6 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button 
                        onClick={() => handleOpenModal(u)}
                        className="p-2 text-neutral-400 hover:text-primary-800 hover:bg-primary-50 rounded-lg transition-all" 
                        title="Editar"
                      >
                        <PencilSquareIcon className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={() => handleDelete(u.id)} 
                        className="p-2 text-neutral-400 hover:text-error hover:bg-rose-50 rounded-lg transition-all" 
                        title="Eliminar"
                      >
                        <TrashIcon className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="5" className="px-8 py-10 text-center text-neutral-400 font-medium italic">
                    {loading ? 'Sincronizando con el servidor...' : 'No se encontraron usuarios registrados.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-neutral-900/60 backdrop-blur-md" onClick={() => setShowModal(false)} />
          <div className="relative bg-white w-full max-w-xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in duration-200">
            <div className="px-8 py-6 bg-primary-900 text-white flex items-center justify-between">
               <div className="flex items-center gap-3">
                  <UserPlusIcon className="w-6 h-6 border-b-2 border-primary-400 pb-1" />
                  <h3 className="text-xl font-black tracking-tight">{editingUser ? 'Actualizar Perfil' : 'Alta de Usuario Nuevo'}</h3>
               </div>
               <button onClick={() => setShowModal(false)} className="bg-white/10 hover:bg-white/20 p-2 rounded-full transition-all">
                  <XMarkIcon className="w-5 h-5" />
               </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="p-10 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                   <label className="text-[10px] font-black text-neutral-400 uppercase tracking-[0.2em] px-1">Vincular Persona</label>
                   <select 
                      {...register('personaId')}
                      className="w-full h-14 px-6 bg-neutral-50 rounded-2xl border-none ring-1 ring-neutral-200 focus:ring-2 focus:ring-primary-800 outline-none transition-all text-sm font-bold"
                   >
                      <option value="">Seleccionar Persona...</option>
                      {personas.map(p => (
                        <option key={p.id} value={p.id}>
                          {p.ci} - {p.nombre} {p.apellido}
                        </option>
                      ))}
                   </select>
                   {errors.personaId && <p className="text-[10px] text-error font-bold px-2">{errors.personaId.message}</p>}
                </div>

                <div className="space-y-3">
                   <label className="text-[10px] font-black text-neutral-400 uppercase tracking-[0.2em] px-1">Asignar Rol</label>
                   <select 
                      {...register('rolId')}
                      className="w-full h-14 px-6 bg-neutral-50 rounded-2xl border-none ring-1 ring-neutral-200 focus:ring-2 focus:ring-primary-800 outline-none transition-all text-sm font-bold"
                   >
                      <option value="">Seleccionar Rol...</option>
                      {roles.map(r => (
                        <option key={r.id} value={r.id}>{r.nombre}</option>
                      ))}
                   </select>
                   {errors.rolId && <p className="text-[10px] text-error font-bold px-2">{errors.rolId.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Input label="Usuario (Username)" {...register('username')} error={errors.username?.message} placeholder="ej: jsmith" />
                <Input label="Email Profesional" {...register('email')} error={errors.email?.message} placeholder="jsmith@hospital.com" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-end">
                <Input 
                  label="Contraseña" 
                  type="password" 
                  {...register('password')} 
                  error={errors.password?.message} 
                  placeholder={editingUser ? "Dejar vacío para no cambiar" : "••••••••"} 
                />
                
                <div className="flex items-center gap-4 p-4 bg-neutral-50 rounded-2xl border border-neutral-100">
                   <input 
                      type="checkbox" 
                      id="accesoFinanzas" 
                      {...register('accesoFinanzas')} 
                      className="w-5 h-5 rounded-lg border-neutral-300 text-primary-800 focus:ring-primary-800"
                   />
                   <label htmlFor="accesoFinanzas" className="text-xs font-black text-neutral-600 uppercase tracking-widest cursor-pointer select-none">
                      Acceso a Finanzas
                   </label>
                </div>
              </div>

              <div className="flex justify-end gap-4 pt-6">
                <Button variant="ghost" type="button" onClick={() => setShowModal(false)} className="px-8">Cerrar</Button>
                <Button variant="primary" icon={ShieldCheckIcon} type="submit" loading={isSubmitting} className="px-10 shadow-primary-xl">
                  {editingUser ? 'Guardar Cambios' : 'Crear Usuario'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default GestionUsuarios;
