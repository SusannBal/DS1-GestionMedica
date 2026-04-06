import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { UserCircleIcon, ArrowRightOnRectangleIcon, BellIcon } from '@heroicons/react/24/outline';
import Button from '../ui/Button';

const Header = () => {
  const { user, logout } = useAuth();

  return (
    <header className="h-20 bg-white border-b border-neutral-200 flex items-center justify-between px-8 sticky top-0 z-40">
      <div className="flex flex-col">
        <h2 className="text-lg font-bold text-neutral-800 leading-tight">Panel de Control</h2>
        <p className="text-xs text-neutral-500">Bienvenido de nuevo al sistema</p>
      </div>

      <div className="flex items-center gap-6">
        <button className="relative text-neutral-400 hover:text-primary-800 p-1.5 transition-colors">
          <BellIcon className="w-6 h-6" />
          <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-danger rounded-full border-2 border-white"></span>
        </button>

        <div className="h-10 w-[1px] bg-neutral-200"></div>

        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-neutral-800 leading-none">{user?.nombre || 'Usuario'}</p>
            <p className="text-[10px] text-primary-700 font-bold uppercase tracking-wider mt-1">{user?.rol || 'Invitado'}</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center text-primary-800">
            <UserCircleIcon className="w-7 h-7" />
          </div>
          <Button variant="ghost" className="!p-1.5 text-neutral-400 hover:text-danger" onClick={logout} title="Cerrar Sesión">
            <ArrowRightOnRectangleIcon className="w-6 h-6" />
          </Button>
        </div>
      </div>
    </header>
  );
};

export default Header;
