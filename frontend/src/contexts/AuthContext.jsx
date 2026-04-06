import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { authService } from '@/services/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = authService.getUser();
    if (storedUser && authService.getToken()) {
      setUser(storedUser);
    }
    setLoading(false);

    // Listen for forced logout events (401, inactivity)
    const handleLogout = () => { setUser(null); };
    window.addEventListener('auth:logout', handleLogout);
    return () => window.removeEventListener('auth:logout', handleLogout);
  }, []);

  const login = useCallback(async (usuario, contrasena) => {
    const data = await authService.login(usuario, contrasena);
    // Normalize to the same shape stored in localStorage by authService.login:
    // { nombre, rol, id, medicoId, accesoFinanzas }
    setUser({
      nombre:         data.nombre,
      rol:            data.rol,
      id:             data.usuarioId,
      medicoId:       data.medicoId,
      accesoFinanzas: data.accesoFinanzas,
    });
    return data;
  }, []);

  const logout = useCallback((reason = 'manual') => {
    authService.logout();
    setUser(null);
    window.dispatchEvent(new CustomEvent('auth:logout', { detail: { reason } }));
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    login,
    logout,
    isAuthenticated: !!user,
    rol: user?.rol ?? null,
    nombre: user?.nombre ?? '',
  }), [user, loading, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuthContext = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthContext must be used inside AuthProvider');
  return ctx;
};
