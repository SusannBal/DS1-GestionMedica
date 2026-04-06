import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { pacienteService } from '@/services/paciente';
import { useToast } from '@/contexts/ToastContext';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { 
  UsersIcon, 
  MagnifyingGlassIcon, 
  CalendarIcon, 
  DocumentTextIcon, 
  CreditCardIcon,
  ChevronRightIcon
} from '@heroicons/react/24/outline';

const BuscadorPacientes = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [searchCi, setSearchCi] = useState('');
  const [pacientes, setPacientes] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchPacientes = async (ci = '') => {
    setLoading(true);
    try {
      // Si el CI está vacío, trae todos (o limpia, según prefieras, pero 'getAll' sin params trae todos)
      const data = await pacienteService.getAll(ci ? { ci } : {});
      setPacientes(data);
    } catch (err) {
      showToast('error', 'Error al buscar pacientes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPacientes();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchPacientes(searchCi);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black text-neutral-800 flex items-center gap-4 tracking-tight">
            <div className="p-3 bg-primary-100 rounded-2xl">
              <UsersIcon className="w-10 h-10 text-primary-800" />
            </div>
            Buscador de Pacientes
          </h1>
          <p className="text-neutral-500 font-medium mt-2 ml-16">
            Gestión centralizada de expedientes mediante identidad única.
          </p>
        </div>
        <Button 
          variant="primary" 
          icon={UsersIcon} 
          onClick={() => navigate('/pacientes/nuevo')}
          className="h-14 px-8 text-lg shadow-primary-xl"
        >
          Nuevo Paciente
        </Button>
      </div>

      <div className="bg-white p-10 rounded-[2.5rem] shadow-premium border border-neutral-100 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5">
           <MagnifyingGlassIcon className="w-40 h-40" />
        </div>
        
        <form onSubmit={handleSearch} className="relative z-10">
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="text-center space-y-2">
              <label className="text-sm font-bold text-neutral-400 uppercase tracking-widest">
                Identificación del Paciente
              </label>
              <h3 className="text-2xl font-bold text-neutral-700">Ingrese el CI para localizar el historial</h3>
            </div>

            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <Input 
                  value={searchCi} 
                  onChange={(e) => setSearchCi(e.target.value)} 
                  placeholder="Ej: 1234567"
                  className="h-16 text-2xl font-bold text-center !rounded-[1.5rem] border-2 focus:border-primary-500 transition-all"
                />
              </div>
              <Button 
                type="submit" 
                variant="primary" 
                loading={loading}
                className="h-16 px-12 text-xl !rounded-[1.5rem] shadow-primary-lg shrink-0"
              >
                Buscar
              </Button>
            </div>
            
            {loading && (
              <p className="text-center text-primary-600 font-bold animate-pulse">
                Sincronizando con el servidor para: {searchCi || 'Todos'}...
              </p>
            )}
            {!loading && searchCi && pacientes.length > 0 && (
              <p className="text-center text-emerald-600 font-bold">
                Se encontraron {pacientes.length} coincidencias para "{searchCi}".
              </p>
            )}
          </div>
        </form>
      </div>

      <div className="bg-white rounded-2xl shadow-card border border-neutral-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-neutral-50 border-b border-neutral-100">
                <th className="px-6 py-4 text-xs font-bold text-neutral-400 uppercase tracking-widest">Paciente</th>
                <th className="px-6 py-4 text-xs font-bold text-neutral-400 uppercase tracking-widest">CI</th>
                <th className="px-6 py-4 text-xs font-bold text-neutral-400 uppercase tracking-widest">Fecha Nac.</th>
                <th className="px-6 py-4 text-xs font-bold text-neutral-400 uppercase tracking-widest text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-50">
              {pacientes.length > 0 ? pacientes.map((p) => (
                <tr key={p.id} className="hover:bg-neutral-50/50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary-50 flex items-center justify-center text-primary-800 text-sm font-bold">
                        {p.persona?.nombre?.[0]}{p.persona?.apellido?.[0]}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-neutral-800">{p.persona?.nombre} {p.persona?.apellido}</p>
                        <p className="text-xs text-neutral-500">{p.persona?.telefono || 'Sin teléfono'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-medium text-neutral-600">{p.persona?.ci}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-neutral-600 font-medium">
                      {p.persona?.fechaNac ? new Date(p.persona.fechaNac).toLocaleDateString() : '-'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                       <Button 
                        variant="ghost" 
                        size="sm" 
                        className="!p-1.5"
                        icon={DocumentTextIcon} 
                        title="Ver Historial"
                        onClick={() => navigate(`/pacientes/${p.id}/historial`)}
                      />
                       <Button 
                        variant="ghost" 
                        size="sm" 
                        className="!p-1.5"
                        icon={CalendarIcon} 
                        title="Agendar Cita"
                        onClick={() => navigate(`/agenda?pacienteId=${p.id}&action=new`)}
                      />
                       <Button 
                        variant="ghost" 
                        size="sm" 
                        className="!p-1.5"
                        icon={CreditCardIcon} 
                        title="Facturar"
                        onClick={() => navigate(`/facturacion/nueva?pacienteId=${p.id}`)}
                      />
                       <button className="p-1.5 text-neutral-300 group-hover:text-primary-800 transition-colors">
                        <ChevronRightIcon className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center text-neutral-400 italic">
                    {loading ? 'Buscando...' : 'No se encontraron pacientes'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default BuscadorPacientes;
