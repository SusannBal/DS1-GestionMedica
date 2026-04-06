import { useToastContext } from '@/contexts/ToastContext';
export function useToast() {
  const { toasts, toast, removeToast } = useToastContext();
  return { toasts, toast, removeToast };
}
