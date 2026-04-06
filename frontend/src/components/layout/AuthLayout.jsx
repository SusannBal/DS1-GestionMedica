import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import ToastContainer from '../ui/Toast';

const AuthLayout = () => {
  const { isAuthenticated } = useAuth();
  
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  return (
    <div className="min-h-screen bg-neutral-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-fade-in">
        <Outlet />
      </div>
      <ToastContainer />
    </div>
  );
};

export default AuthLayout;
