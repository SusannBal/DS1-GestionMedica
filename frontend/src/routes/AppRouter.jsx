import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Layouts
import AuthLayout from '@/components/layout/AuthLayout';
import MainLayout from '@/components/layout/MainLayout';

// Guards
import PrivateRoute from './PrivateRoute';
import RolRoute from './RolRoute';
import { ROLES } from '@/hooks/useAuth';

// Pages - Essential ones first
import LoginPage from '@/pages/auth/LoginPage';
import DashboardRouter from '@/pages/dashboard/DashboardRouter';

import RegisterPaciente from '@/pages/pacientes/RegistroPaciente';
import BuscadorPacientes from '@/pages/pacientes/BuscadorPacientes';
import HistorialClinico from '@/pages/pacientes/HistorialClinico';
import AgendaCitas from '@/pages/agenda/AgendaCitas';
import RegistroTriaje from '@/pages/triaje/RegistroTriaje';
import ConsultaMedica from '@/pages/consulta/ConsultaMedica';
import FarmaciaInventario from '@/pages/farmacia/FarmaciaInventario';
import FarmaciaVentas from '@/pages/farmacia/FarmaciaVentas';
import FacturacionNueva from '@/pages/facturacion/FacturacionNueva';

// Config Pages
import GestionUsuarios from '@/pages/config/GestionUsuarios';
import GestionEspecialidades from '@/pages/config/GestionEspecialidades';
import GestionStaff from '@/pages/config/GestionStaff';
import ReportesFinancieros from '@/pages/dashboard/ReportesFinancieros';

const AppRouter = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/auth" element={<AuthLayout />}>
        <Route path="login" element={<LoginPage />} />
        <Route path="" element={<Navigate to="/auth/login" replace />} />
      </Route>

      {/* Private Routes */}
      <Route element={<PrivateRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/dashboard" element={<DashboardRouter />} />
          
          {/* Paciente Module */}
          <Route path="/pacientes" element={<BuscadorPacientes />} />
          <Route path="/pacientes/nuevo" element={<RegisterPaciente />} />
          <Route path="/pacientes/:id/historial" element={<HistorialClinico />} />

          {/* Agenda Module */}
          <Route path="/agenda" element={<AgendaCitas />} />

          {/* Triaje Module (Nurse) */}
          <Route path="/triaje" element={<RegistroTriaje />} />

          {/* Consulta Module (Doctor) */}
          <Route path="/consulta/nueva" element={<ConsultaMedica />} />

          {/* Farmacia Module (Pharmacist / Director) */}
          <Route element={<RolRoute allowedRoles={[ROLES.DIRECTOR, ROLES.FARMACEUTICO, ROLES.FARMACEUTICO_ACCENT]} />}>
            <Route path="/farmacia" element={<FarmaciaVentas />} />
            <Route path="/farmacia/inventario" element={<FarmaciaInventario />} />
          </Route>

          {/* Facturacion Module */}
          <Route path="/facturacion/nueva" element={<FacturacionNueva />} />

          {/* Reportes Module (Conditional) */}
          <Route element={<RolRoute allowedRoles={[ROLES.DIRECTOR, ROLES.ENCARGADO]} module="reportes" />}>
            <Route path="/reportes/financieros" element={<ReportesFinancieros />} />
          </Route>

          {/* Config Module (Admin Only) */}
          <Route element={<RolRoute allowedRoles={[ROLES.DIRECTOR, ROLES.ENCARGADO]} />}>
            <Route path="/config/usuarios" element={<GestionUsuarios />} />
            <Route path="/config/especialidades" element={<GestionEspecialidades />} />
            <Route path="/config/medicos" element={<GestionStaff />} />
          </Route>

          {/* Default Redirect */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Route>
    </Routes>
  );
};

export default AppRouter;
