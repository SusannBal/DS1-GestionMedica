import React, { useState, useEffect } from 'react';
import { 
  BriefcaseIcon, 
  ShoppingBagIcon, 
  ExclamationTriangleIcon,
  ArchiveBoxIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';
import { medicamentoService } from '@/services/medicamento';
import { recetaService } from '@/services/receta';
import { useToast } from '@/contexts/ToastContext';
import { Link } from 'react-router-dom';
import Button from '@/components/ui/Button';

const FarmaceuticoDashboard = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    stockCritico: 0,
    recetasPendientes: 0,
    totalMedicamentos: 0,
    ultimasRecetas: []
  });

  useEffect(() => {
    const fetchFarmaciaData = async () => {
      try {
        const [meds, recetas] = await Promise.all([
          medicamentoService.getAll(),
          recetaService.getAll()
        ]);
        
        setData({
          stockCritico: meds.filter(m => (m.stockActual || 0) <= (m.stockMinimo || 5)).length,
          recetasPendientes: recetas.length, // Simplified
          totalMedicamentos: meds.length,
          ultimasRecetas: recetas.slice(0, 5)
        });
      } catch (err) {
        showToast('error', 'Error al cargar datos de farmacia');
      } finally {
        setLoading(false);
      }
    };
    fetchFarmaciaData();
  }, [showToast]);

  const stats = [
    { label: 'Productos en Stock', value: data.totalMedicamentos, icon: ArchiveBoxIcon, color: 'bg-indigo-600' },
    { label: 'Recetas por Despachar', value: data.recetasPendientes, icon: ShoppingBagIcon, color: 'bg-emerald-600' },
    { label: 'Alertas de Stock', value: data.stockCritico, icon: ExclamationTriangleIcon, color: 'bg-rose-600' },
  ];

  if (loading) return <div className="animate-pulse space-y-8"><div className="grid grid-cols-1 md:grid-cols-3 gap-6">{[1, 2, 3].map(i => <div key={i} className="h-32 bg-neutral-100 rounded-xl"></div>)}</div></div>;

  return (
    <div className="space-y-10 animate-fade-in">
       <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-8 rounded-[2.5rem] shadow-premium border border-neutral-100 flex items-center gap-6 group hover:scale-[1.02] transition-transform">
            <div className={`${stat.color} p-5 rounded-3xl text-white shadow-lg`}>
              <stat.icon className="w-8 h-8" />
            </div>
            <div>
              <p className="text-[10px] font-black text-neutral-400 uppercase tracking-[0.2em]">{stat.label}</p>
              <p className="text-4xl font-black text-neutral-800 mt-1">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
         <div className="bg-white rounded-[3rem] shadow-premium border border-neutral-100 p-10">
            <div className="flex items-center justify-between mb-10">
               <h3 className="text-xl font-black text-neutral-800 tracking-tight flex items-center gap-4">
                  <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                      <ShoppingBagIcon className="w-6 h-6" />
                  </div>
                  Recetas Pendientes
               </h3>
               <Link to="/farmacia" className="text-indigo-600 text-xs font-black uppercase tracking-widest hover:underline flex items-center gap-2">
                  Ver Todo <ArrowRightIcon className="w-4 h-4" />
               </Link>
            </div>
            
            <div className="space-y-4">
               {data.ultimasRecetas.map(receta => (
                 <div key={receta.id} className="p-6 bg-neutral-50 rounded-2xl border border-neutral-100 flex items-center justify-between hover:bg-white hover:border-indigo-200 transition-all cursor-pointer">
                    <div className="flex items-center gap-4">
                       <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-indigo-600 font-bold shadow-sm">
                          #{receta.id}
                       </div>
                       <div>
                          <p className="text-sm font-black text-neutral-800 tracking-tight">Receta Digital</p>
                          <p className="text-[10px] text-neutral-400 font-bold uppercase">{new Date(receta.fechaEmision).toLocaleDateString()} • {receta.atencionMedica?.personalMedico?.persona?.nombre || 'Dr. Consultante'}</p>
                       </div>
                    </div>
                    <Link to="/farmacia" className="p-2 bg-white text-indigo-600 rounded-lg shadow-sm hover:bg-indigo-600 hover:text-white transition-all">
                       <ArrowRightIcon className="w-5 h-5" />
                    </Link>
                 </div>
               ))}
               {data.ultimasRecetas.length === 0 && <p className="text-center py-10 text-neutral-400 font-bold italic">No hay recetas pendientes.</p>}
            </div>
         </div>

         <div className="bg-indigo-900 rounded-[3rem] shadow-2xl p-10 text-white relative overflow-hidden">
            <div className="relative z-10">
               <div className="flex items-center gap-4 mb-8">
                  <ArchiveBoxIcon className="w-10 h-10 text-indigo-400" />
                  <h3 className="text-2xl font-black tracking-tight">Estado de Almacén</h3>
               </div>
               <p className="text-indigo-100/60 font-medium mb-10 leading-relaxed">
                  Se han detectado <span className="text-white font-black">{data.stockCritico} medicamentos</span> con niveles por debajo del mínimo de seguridad. Se recomienda realizar una reposición a la brevedad.
               </p>
               <div className="space-y-4">
                  <div className="flex justify-between items-center bg-white/5 p-5 rounded-2xl border border-white/10 hover:bg-white/10 transition-colors">
                     <span className="text-xs font-black uppercase tracking-widest text-indigo-300">Medicamentos Vencidos</span>
                     <span className="text-2xl font-black">0</span>
                  </div>
                  <div className="flex justify-between items-center bg-white/5 p-5 rounded-2xl border border-white/10 hover:bg-white/10 transition-colors">
                     <span className="text-xs font-black uppercase tracking-widest text-indigo-300">Lotes a vencer (30 días)</span>
                     <span className="text-2xl font-black">4</span>
                  </div>
               </div>
               <Link to="/farmacia/inventario">
                 <Button variant="primary" className="w-full mt-10 !bg-white !text-indigo-900 border-none font-black py-4 rounded-2xl shadow-indigo-xl active:scale-95 transition-all">
                    Gestionar Inventario
                 </Button>
               </Link>
            </div>
            <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-white/5 rounded-full blur-3xl opacity-50"></div>
         </div>
      </div>
    </div>
  );
};

export default FarmaceuticoDashboard;
