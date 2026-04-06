import { createContext, useContext, useState, useCallback, useId, useMemo } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const baseId = useId();
  let counter = 0;

  const addToast = useCallback(({ message, type = 'info', duration = 4000 }) => {
    const id = `${baseId}-${++counter}-${Date.now()}`;
    setToasts((prev) => [...prev, { id, message, type, duration }]);
    if (duration > 0) {
      setTimeout(() => removeToast(id), duration);
    }
    return id;
  }, [baseId]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useMemo(() => ({
    success: (message, opts) => addToast({ message, type: 'success', ...opts }),
    error:   (message, opts) => addToast({ message, type: 'error',   ...opts }),
    warning: (message, opts) => addToast({ message, type: 'warning', ...opts }),
    info:    (message, opts) => addToast({ message, type: 'info',    ...opts }),
  }), [addToast]);

  const value = useMemo(() => ({ 
    toasts, 
    toast, 
    removeToast 
  }), [toasts, toast, removeToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
    </ToastContext.Provider>
  );
}

export const useToastContext = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToastContext must be inside ToastProvider');
  return ctx;
};

export const useToast = () => {
  const { toast } = useToastContext();
  
  const showToast = useCallback((type, message) => {
    if (toast[type]) {
      toast[type](message);
    } else {
      toast.info(message);
    }
  }, [toast]);

  return { showToast, toast };
};
