import React, { Suspense, lazy } from 'react';
import { useAuth } from '@/hooks/useAuth';
import Button from '@/components/ui/Button';

// Lazy load role dashboards
const DirectorDashboard      = lazy(() => import('./roles/DirectorDashboard'));
const MedicoDashboard        = lazy(() => import('./roles/MedicoDashboard'));
const EnfermeraDashboard     = lazy(() => import('./roles/EnfermeraDashboard'));
const SecretariaDashboard    = lazy(() => import('./roles/SecretariaDashboard'));
const RecepcionistaDashboard = lazy(() => import('./roles/RecepcionistaDashboard'));
const FarmaceuticoDashboard   = lazy(() => import('./roles/FarmaceuticoDashboard'));

const DashboardRouter = () => {
  const { rol, nombre, ROLES } = useAuth();

  const renderDashboard = () => {
    // Normalization to handle accents and casing (e.g., Farmacéutico -> farmaceutico)
    const normalizedRol = rol?.toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();

    switch (normalizedRol) {
      case 'director':
      case 'administrador':
      case 'encargado':     return <DirectorDashboard />;
      
      case 'medico':
      case 'doctor':        return <MedicoDashboard />;
      
      case 'enfermera':     return <EnfermeraDashboard />;
      
      case 'secretaria':    return <SecretariaDashboard />;
      
      case 'recepcionista': return <RecepcionistaDashboard />;
      
      case 'farmaceutico':  return <FarmaceuticoDashboard />;

      default: 
        console.warn('Rol no reconocido:', rol, '(', normalizedRol, ')');
        return <div className="p-8 bg-amber-50 text-amber-700 rounded-2xl">Rol no reconocido para el dashboard.</div>;
    }
  };

  return (
    <div className="space-y-8">
      {/* Universal Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-8 rounded-2xl shadow-card border border-neutral-100">
        <div>
          <h1 className="text-3xl font-extrabold text-neutral-800">
            ¡Hola, {nombre}!
          </h1>
          <p className="text-neutral-500 mt-2 flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-success"></span>
            Sistema en línea • Acceso como <span className="font-bold text-primary-800 uppercase tracking-widest text-[10px] ml-1">{rol}</span>
          </p>
        </div>
        
        <div className="flex gap-3">
          <Button variant="ghost" size="sm">Ajustes Rápidos</Button>
        </div>
      </div>

      <Suspense fallback={<div className="animate-pulse bg-neutral-100 h-64 rounded-3xl"></div>}>
        {renderDashboard()}
      </Suspense>
    </div>
  );
};

export default DashboardRouter;
