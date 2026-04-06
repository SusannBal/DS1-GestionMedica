import React, { useState, useEffect } from 'react';
import { personalMedicoService } from '@/services/personalMedico';
import { usuarioService } from '@/services/usuario';
import { especialidadService } from '@/services/especialidad';
import { useToast } from '@/contexts/ToastContext';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { 
  BuildingOfficeIcon, 
  UserPlusIcon, 
  AcademicCapIcon, 
  IdentificationIcon,
  TrashIcon,
  ClockIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';

const DAYS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];

const GestionMedico = () => {
  const { showToast } = useToast();
  const [medicos, setMedicos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [especialidades, setEspecialidades] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modals
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  
  // Form States
  const [selectedMedico, setSelectedMedico] = useState(null);
  const [linkData, setLinkData] = useState({ personaId: '', numeroLicencia: '', aniosExperiencia: 0 });
  const [scheduleData, setScheduleData] = useState({});

  const fetchData = async () => {
    setLoading(true);
    try {
      const [m, u, e] = await Promise.all([
        personalMedicoService.getAll(),
        usuarioService.getAll(),
        especialidadService.getAll()
      ]);
      setMedicos(m);
      setUsuarios(u.filter(usr => !m.some(med => med.personaId === usr.personaId)));
      setEspecialidades(e);
    } catch (err) {
      showToast('error', 'Error al cargar datos del staff');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleLinkMedico = async () => {
    if (!linkData.personaId) return showToast('error', 'Seleccione una persona');
    try {
      await personalMedicoService.create({
        personaId: Number(linkData.personaId),
        numeroLicencia: linkData.numeroLicencia,
        aniosExperiencia: Number(linkData.aniosExperiencia)
      });
      showToast('success', 'Médico vinculado correctamente');
      setShowLinkModal(false);
      fetchData();
    } catch (err) {
      showToast('error', 'Error: ' + (err.response?.data || err.message));
    }
  };

  const openScheduleModal = (medico) => {
    setSelectedMedico(medico);
    let currentSchedule = {};
    try {
      currentSchedule = medico.horario ? JSON.parse(medico.horario) : {};
    } catch {
      currentSchedule = {};
    }
    
    // Initialize defaults for missing days
    const fullSchedule = {};
    DAYS.forEach(day => {
      fullSchedule[day] = currentSchedule[day] || { activo: false, desde: '08:00', hasta: '17:00' };
    });
    
    setScheduleData(fullSchedule);
    setShowScheduleModal(true);
  };

  const handleSaveSchedule = async () => {
    try {
      await personalMedicoService.update(selectedMedico.id, {
        ...selectedMedico,
        horario: JSON.stringify(scheduleData)
      });
      showToast('success', 'Horario actualizado correctamente');
      setShowScheduleModal(false);
      fetchData();
    } catch (err) {
      showToast('error', 'Error al guardar horario');
    }
  };

  const toggleDay = (day) => {
    setScheduleData({
      ...scheduleData,
      [day]: { ...scheduleData[day], activo: !scheduleData[day].activo }
    });
  };

  const updateTime = (day, field, value) => {
    setScheduleData({
        ...scheduleData,
        [day]: { ...scheduleData[day], [field]: value }
    });
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
            <h1 className="text-2xl font-black text-neutral-800 flex items-center gap-3 tracking-tight">
                <BuildingOfficeIcon className="w-8 h-8 text-primary-800" />
                Gestión Staff Médico
            </h1>
            <p className="text-neutral-500 text-sm font-medium mt-1">Vinculación de perfiles clínicos y configuración de disponibilidad</p>
        </div>
        <Button variant="primary" icon={UserPlusIcon} onClick={() => setShowLinkModal(true)}>
          Nuevo Registro Médico
        </Button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {loading ? (
          [1, 2].map(i => <div key={i} className="h-64 bg-neutral-100 rounded-3xl animate-pulse"></div>)
        ) : medicos.map((m) => (
          <div key={m.id} className="bg-white p-10 rounded-[2.5rem] shadow-premium border border-neutral-100 flex flex-col sm:flex-row items-start gap-8 group hover:border-primary-200 transition-all duration-300">
            <div className="w-24 h-24 rounded-3xl bg-primary-100 text-primary-800 flex items-center justify-center font-black text-3xl shrink-0 uppercase tracking-tighter shadow-inner relative overflow-hidden">
               <div className="absolute top-0 right-0 w-8 h-8 bg-white/20 rounded-bl-full"></div>
               {m.persona?.nombre?.charAt(0)}{m.persona?.apellido?.charAt(0)}
            </div>
            <div className="flex-1 space-y-5 w-full">
              <div>
                <div className="flex items-center gap-2">
                    <h3 className="text-xl font-black text-neutral-800 tracking-tight">{m.persona?.nombre} {m.persona?.apellido}</h3>
                    <CheckCircleIcon className="w-5 h-5 text-success" />
                </div>
                <div className="flex items-center gap-3 mt-1">
                    <span className="text-[10px] text-neutral-400 font-black uppercase tracking-widest bg-neutral-50 px-2 py-1 rounded">
                        ID: {m.id}
                    </span>
                    <span className="text-[10px] text-primary-600 font-black uppercase tracking-widest bg-primary-50 px-2 py-1 rounded">
                        LIC: {m.numeroLicencia || 'P-00000'}
                    </span>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {m.medicoEspecialidades?.length > 0 ? m.medicoEspecialidades.map(me => (
                  <span key={me.id} className="px-3 py-1.5 bg-neutral-900 text-white text-[10px] font-black rounded-xl uppercase tracking-tighter">
                    {me.especialidad?.nombre}
                  </span>
                )) : (
                  <span className="text-[10px] text-neutral-400 font-bold uppercase italic tracking-widest">Sin especialidades activas</span>
                )}
              </div>

              <div className="flex items-center gap-4 pt-6 border-t border-neutral-100 mt-6 overflow-hidden">
                <button 
                  onClick={() => openScheduleModal(m)}
                  className="flex items-center gap-2 text-[10px] font-black text-primary-800 uppercase hover:text-primary-600 transition-colors bg-primary-50 px-4 py-2 rounded-xl"
                >
                    <ClockIcon className="w-4 h-4" />
                    Horario Laboral
                </button>
                <button className="text-[10px] font-black text-neutral-400 uppercase hover:text-primary-800 transition-colors">Especialidades</button>
                <button className="text-[10px] font-black text-error/40 uppercase hover:text-error transition-colors ml-auto">Baja Staff</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* MODAL: VINCULAR MEDICO */}
      {showLinkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary-900/60 backdrop-blur-md animate-fade-in">
           <div className="bg-white w-full max-w-lg rounded-[2.5rem] p-10 space-y-8 animate-in zoom-in duration-300 shadow-2xl">
              <h3 className="text-2xl font-black text-neutral-800 flex items-center gap-4 tracking-tight">
                <div className="p-3 bg-primary-100 rounded-2xl text-primary-800">
                    <IdentificationIcon className="w-8 h-8" />
                </div>
                Vincular Personal Médico
              </h3>
              
              <div className="space-y-6">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-neutral-400 uppercase tracking-widest px-1">Usuario del Sistema</label>
                    <select 
                      className="w-full h-14 px-6 bg-neutral-50 rounded-2xl border-none ring-1 ring-neutral-200 text-sm font-bold focus:ring-2 focus:ring-primary-800 transition-all outline-none"
                      value={linkData.personaId}
                      onChange={(e) => setLinkData({...linkData, personaId: e.target.value})}
                    >
                       <option value="">Seleccione identificación...</option>
                       {usuarios.map(u => (
                           <option key={u.id} value={u.personaId}>
                               {u.persona?.nombre} {u.persona?.apellido} (@{u.username})
                           </option>
                       ))}
                    </select>
                 </div>
                 
                 <div className="grid grid-cols-2 gap-6">
                    <Input 
                        label="Matrícula Profesional" 
                        placeholder="MP-XXXXX" 
                        value={linkData.numeroLicencia}
                        onChange={(e) => setLinkData({...linkData, numeroLicencia: e.target.value})}
                    />
                    <Input 
                        label="Años Experiencia" 
                        type="number" 
                        placeholder="0" 
                        value={linkData.aniosExperiencia}
                        onChange={(e) => setLinkData({...linkData, aniosExperiencia: e.target.value})}
                    />
                 </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button variant="ghost" onClick={() => setShowLinkModal(false)}>Cancelar</Button>
                <Button variant="primary" onClick={handleLinkMedico}>Confirmar Alta</Button>
              </div>
           </div>
        </div>
      )}

      {/* MODAL: HORARIOS */}
      {showScheduleModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary-900/60 backdrop-blur-md animate-fade-in">
             <div className="bg-white w-full max-w-2xl rounded-[3rem] p-12 space-y-10 animate-in zoom-in duration-300 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-2 h-full bg-primary-800"></div>
                <div>
                    <h3 className="text-3xl font-black text-neutral-800 tracking-tight flex items-center gap-3">
                        <ClockIcon className="w-8 h-8 text-primary-800" />
                        Disponibilidad Semanal
                    </h3>
                    <p className="text-neutral-500 font-medium text-sm mt-1">
                        Establezca los días y rangos horarios para el Dr. {selectedMedico?.persona?.nombre}
                    </p>
                </div>

                <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-4 scrollbar-thin">
                   {DAYS.map(day => (
                       <div key={day} className={`flex items-center gap-6 p-5 rounded-3xl border transition-all ${
                           scheduleData[day].activo ? 'bg-primary-50/50 border-primary-200' : 'bg-neutral-50 border-neutral-100 opacity-60'
                       }`}>
                          <div className="flex items-center gap-4 w-32 shrink-0">
                                <input 
                                    type="checkbox" 
                                    className="w-5 h-5 rounded-lg text-primary-800 border-neutral-300 focus:ring-primary-800"
                                    checked={scheduleData[day].activo}
                                    onChange={() => toggleDay(day)}
                                />
                                <span className="text-sm font-black text-neutral-700 capitalize">{day}</span>
                          </div>

                          <div className="flex-1 flex items-center gap-4">
                             <div className="flex-1">
                                <label className="text-[10px] font-black text-neutral-400 uppercase tracking-widest block mb-1">Entrada</label>
                                <input 
                                    type="time" 
                                    disabled={!scheduleData[day].activo}
                                    className="w-full bg-white px-4 py-2 rounded-xl border-none ring-1 ring-neutral-200 text-sm font-bold disabled:bg-neutral-100"
                                    value={scheduleData[day].desde}
                                    onChange={(e) => updateTime(day, 'desde', e.target.value)}
                                />
                             </div>
                             <div className="text-neutral-300 font-black">→</div>
                             <div className="flex-1">
                                <label className="text-[10px] font-black text-neutral-400 uppercase tracking-widest block mb-1">Salida</label>
                                <input 
                                    type="time" 
                                    disabled={!scheduleData[day].activo}
                                    className="w-full bg-white px-4 py-2 rounded-xl border-none ring-1 ring-neutral-200 text-sm font-bold disabled:bg-neutral-100"
                                    value={scheduleData[day].hasta}
                                    onChange={(e) => updateTime(day, 'hasta', e.target.value)}
                                />
                             </div>
                          </div>
                       </div>
                   ))}
                </div>

                <div className="flex justify-end gap-3 pt-6">
                    <Button variant="ghost" onClick={() => setShowScheduleModal(false)}>Descartar</Button>
                    <Button variant="primary" onClick={handleSaveSchedule}>Guardar Planificación</Button>
                </div>
             </div>
          </div>
      )}
    </div>
  );
};

export default GestionMedico;
