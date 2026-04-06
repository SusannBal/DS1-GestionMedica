import React from 'react';
import { useToast } from '@/hooks/useToast';
import { 
  CheckCircleIcon, 
  ExclamationCircleIcon, 
  InformationCircleIcon, 
  XMarkIcon,
  ExclamationTriangleIcon 
} from '@heroicons/react/24/solid';

const ToastContainer = () => {
  const { toasts, removeToast } = useToast();

  const icons = {
    success: <CheckCircleIcon className="w-6 h-6 text-success" />,
    error:   <ExclamationCircleIcon className="w-6 h-6 text-danger" />,
    warning: <ExclamationTriangleIcon className="w-6 h-6 text-warning" />,
    info:    <InformationCircleIcon className="w-6 h-6 text-primary-500" />,
  };

  const borders = {
    success: 'border-l-success',
    error:   'border-l-danger',
    warning: 'border-l-warning',
    info:    'border-l-primary-500',
  };

  return (
    <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-3 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`
            flex items-center gap-4 bg-white shadow-card-md rounded-lg p-4 
            border-l-4 ${borders[t.type]} min-w-[300px] max-w-[450px]
            pointer-events-auto animate-slide-in
          `}
        >
          <div className="flex-shrink-0">{icons[t.type]}</div>
          <div className="flex-1 text-sm font-medium text-neutral-800">{t.message}</div>
          <button 
            onClick={() => removeToast(t.id)}
            className="flex-shrink-0 text-neutral-400 hover:text-neutral-600 transition-colors"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;
