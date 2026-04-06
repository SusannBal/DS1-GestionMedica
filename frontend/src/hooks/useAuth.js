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
  FARMACEUTICO_ACCENT: 'Farmacéutico',
  MEDICO:        'Medico',
  MEDICO_ACCENT:  'Médico',
};

// Modules accessible per role (using normalized keys)
export const ROL_MODULES = {
  director:      ['dashboard','pacientes','agenda','triaje','consulta','farmacia','facturacion','reportes','config'],
  encargado:     ['dashboard','pacientes','agenda','triaje','consulta','farmacia','facturacion','reportes','config'],
  medico:        ['dashboard','pacientes','consulta','triaje'],
  enfermera:     ['dashboard','triaje','agenda','pacientes'],
  secretaria:    ['dashboard','pacientes','agenda','facturacion','reportes'],
  recepcionista: ['dashboard','pacientes','agenda'],
  farmaceutico:  ['dashboard','farmacia'],
};

export function useAuth() {
  const { user, loading, login, logout, isAuthenticated, rol, nombre } = useAuthContext();

  const hasAccess = (module) => {
    if (!rol) return false;
    
    // Normalize role for robust mapping
    const normalizedRolForAccess = rol.toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();

    // Rule: Encargado only has access to reportes if accesoFinanzas is true
    if (normalizedRolForAccess === 'encargado' && module === 'reportes' && !user?.accesoFinanzas) {
      return false;
    }

    // Map the normalized role to ROL_MODULES (which use non-accented lowercase keys now)
    return (ROL_MODULES[normalizedRolForAccess] ?? []).includes(module);
  };

  const hasRole = (...roles) => roles.includes(rol);

  return { user, loading, login, logout, isAuthenticated, rol, nombre, hasAccess, hasRole, ROLES };
}
