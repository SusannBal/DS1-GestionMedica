import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { 
  HomeIcon, 
  UsersIcon, 
  CalendarDaysIcon, 
  HeartIcon, 
  BeakerIcon, 
  BriefcaseIcon,
  ChartBarIcon, 
  Cog6ToothIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CreditCardIcon,
  AcademicCapIcon,
  BuildingOfficeIcon,
  ShieldCheckIcon,
  ArchiveBoxIcon
} from '@heroicons/react/24/outline';

const Sidebar = () => {
  const { hasAccess, rol, ROLES } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: HomeIcon, module: 'dashboard' },
    { name: 'Pacientes', path: '/pacientes', icon: UsersIcon, module: 'pacientes' },
    { name: 'Agenda', path: '/agenda', icon: CalendarDaysIcon, module: 'agenda' },
    { name: 'Triaje', path: '/triaje', icon: HeartIcon, module: 'triaje' },
    { name: 'Consulta', path: '/consulta/nueva', icon: BeakerIcon, module: 'consulta' },
    { name: 'Farmacia (Ventas)', path: '/farmacia', icon: BriefcaseIcon, module: 'farmacia' },
    { name: 'Inventario Farmacia', path: '/farmacia/inventario', icon: ArchiveBoxIcon, module: 'farmacia' },
    { name: 'Facturación', path: '/facturacion/nueva', icon: CreditCardIcon, module: 'facturacion' },
    { name: 'Reportes', path: '/reportes/financieros', icon: ChartBarIcon, module: 'reportes' },
    { name: 'Gestión Usuarios', path: '/config/usuarios', icon: ShieldCheckIcon, module: 'config' },
    { name: 'Especialidades', path: '/config/especialidades', icon: AcademicCapIcon, module: 'config' },
    { name: 'Staff Médico', path: '/config/medicos', icon: BuildingOfficeIcon, module: 'config' },
  ];

  const filteredMenu = menuItems.filter(item => hasAccess(item.module));

  return (
    <aside className={`
      relative flex flex-col bg-primary-900 transition-all duration-300 h-screen
      ${isCollapsed ? 'w-20' : 'w-64'}
    `}>
      <div className="flex items-center gap-3 px-5 py-6 border-b border-white/10 overflow-hidden shrink-0">
        <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center shrink-0">
          <HeartIcon className="w-6 h-6 text-primary-800" />
        </div>
        {!isCollapsed && (
          <div className="ml-1">
            <h1 className="text-white text-lg font-bold leading-none">Samaritano</h1>
            <p className="text-white/60 text-[10px] mt-1 font-medium tracking-widest uppercase">Gestión Médica</p>
          </div>
        )}
      </div>

      <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto scrollbar-thin">
        {filteredMenu.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `
              nav-link ${isActive ? 'nav-link-active' : ''}
              ${isCollapsed ? 'justify-center px-0' : ''}
            `}
            title={isCollapsed ? item.name : ''}
          >
            <item.icon className="w-6 h-6 shrink-0" />
            {!isCollapsed && <span>{item.name}</span>}
          </NavLink>
        ))}
      </nav>

      <button 
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute top-20 -right-4 w-8 h-8 rounded-full bg-white shadow-card flex items-center justify-center text-primary-800 hover:text-primary-600 transition-colors border border-neutral-100"
      >
        {isCollapsed ? <ChevronRightIcon className="w-5 h-5" /> : <ChevronLeftIcon className="w-5 h-5" />}
      </button>

      <div className="p-4 border-t border-white/10 overflow-hidden shrink-0">
        {!isCollapsed ? (
          <div className="bg-white/5 rounded-lg p-3">
            <p className="text-white/40 text-[10px] uppercase font-bold tracking-wider mb-1">Tu Rol</p>
            <p className="text-white text-sm font-semibold truncate">{rol || 'Sin Rol'}</p>
          </div>
        ) : (
          <div className="w-full h-1 text-center text-white/40 text-[8px] font-bold">ROL</div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
