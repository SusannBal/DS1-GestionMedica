import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

const RolRoute = ({ allowedRoles = [], module = null }) => {
  const { rol, hasAccess } = useAuth();

  const isAllowed = allowedRoles.includes(rol) && (!module || hasAccess(module));

  if (!rol || !isAllowed) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

export default RolRoute;
