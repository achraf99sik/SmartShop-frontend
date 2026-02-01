import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import type { Role } from '../types';

interface ProtectedProps {
  allowedRoles?: Role[];
}

const ProtectedRoutes: React.FC<ProtectedProps> = ({ allowedRoles }) => {
  const { isAuthenticated, user, loading } = useSelector((state: RootState) => state.auth);

  if (loading) {
   
    return <div>Loading...</div>; 
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
   
    return <div>Unauthorized Access</div>; 
  }

  return <Outlet />;
};

export default ProtectedRoutes;
