import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../store/authStore';

export function ProtectedRoute({ children, roles }) {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#D8F3DC' }}>
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#2D6A4F] border-t-transparent"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles && !roles.includes(user?.role)) {
    // Redirect to their own dashboard
    const dashMap = {
      admin: '/admin/dashboard',
      receptionist: '/receptionist/dashboard',
      housekeeping: '/worker/tasks',
      kitchen: '/worker/tasks',
      server: '/worker/tasks',
      manager: '/admin/dashboard',
      customer: '/my-bookings'
    };
    return <Navigate to={dashMap[user?.role] || '/'} replace />;
  }

  return children;
}
