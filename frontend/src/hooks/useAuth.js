import { useAuthContext } from '@/contexts/AuthContext';

// Role constants
export const ROLES = {
  DIRECTOR:      'Director',
  ENCARGADO:     'Encargado',
  MEDICO:        'Medico',
  ENFERMERA:     'Enfermera',
  SECRETARIA:    'Secretaria',
  RECEPCIONISTA: 'Recepcionista',
  FARMACEUTICO:  'Farmaceutico',
};

// Modules accessible per role
export const ROL_MODULES = {
  [ROLES.DIRECTOR]:      ['dashboard','pacientes','agenda','triaje','consulta','farmacia','facturacion','reportes','config'],
  [ROLES.ENCARGADO]:     ['dashboard','pacientes','agenda','triaje','consulta','farmacia','facturacion','reportes','config'],
  [ROLES.MEDICO]:        ['dashboard','pacientes','consulta','triaje'],
  [ROLES.ENFERMERA]:     ['dashboard','triaje','agenda','pacientes'],
  [ROLES.SECRETARIA]:    ['dashboard','pacientes','agenda','facturacion','reportes'],
  [ROLES.RECEPCIONISTA]: ['dashboard','pacientes','agenda'],
  [ROLES.FARMACEUTICO]:  ['dashboard','farmacia'],
};

export function useAuth() {
  const { user, loading, login, logout, isAuthenticated, rol, nombre } = useAuthContext();

  const hasAccess = (module) => {
    if (!rol) return false;
    
    // Rule: Encargado only has access to reportes if accesoFinanzas is true
    if (rol === ROLES.ENCARGADO && module === 'reportes' && !user?.accesoFinanzas) {
      return false;
    }

    return (ROL_MODULES[rol] ?? []).includes(module);
  };

  const hasRole = (...roles) => roles.includes(rol);

  return { user, loading, login, logout, isAuthenticated, rol, nombre, hasAccess, hasRole, ROLES };
}
