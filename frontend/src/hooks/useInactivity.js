import { useEffect, useRef, useCallback } from 'react';
import { useAuth } from './useAuth';

/**
 * Custom hook to handle automatic logout after 15 minutes of inactivity.
 * Listen to mousemove, keydown, click events to reset the timer.
 */
export const useInactivity = (timeoutMs = 15 * 60 * 1000) => {
  const { logout, isAuthenticated } = useAuth();
  const timerRef = useRef(null);

  const resetTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    
    if (isAuthenticated) {
      timerRef.current = setTimeout(() => {
        console.warn('Inactivity timeout reached. Logging out...');
        logout();
        // Redirect is handled by the auth state change in AppRouter/PrivateRoute
        alert('Sesión expirada por inactividad');
      }, timeoutMs);
    }
  }, [logout, isAuthenticated, timeoutMs]);

  useEffect(() => {
    const events = ['mousemove', 'keydown', 'mousedown', 'touchstart'];
    
    const handleActivity = () => resetTimer();

    if (isAuthenticated) {
      events.forEach(event => document.addEventListener(event, handleActivity));
      resetTimer();
    }

    return () => {
      events.forEach(event => document.removeEventListener(event, handleActivity));
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isAuthenticated, resetTimer]);
};
