import { ReactNode } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { useAppSelector } from '@/hooks/useStore';
import { ROLES, ROUTES } from '@/config/constants';

interface ProtectedRouteProps {
  allowedRoles: readonly string[];
  children?: ReactNode;
}

export const ProtectedRoute = ({ allowedRoles, children }: ProtectedRouteProps) => {
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />;
  }

  if (user && !allowedRoles.includes(user.role)) {
    const defaultRoute = getDefaultRouteForRole(user.role);
    return <Navigate to={defaultRoute} replace />;
  }

  return children ? <>{children}</> : <Outlet />;
};

const getDefaultRouteForRole = (role: string): string => {
  switch (role) {
    case ROLES.ADMIN:
      return ROUTES.ADMIN_DASHBOARD;
    case ROLES.MANAGER:
      return ROUTES.MANAGER_DASHBOARD;
    case ROLES.ENTERPRISE:
      return ROUTES.ENTERPRISE_DASHBOARD;
    case ROLES.USER:
    default:
      return ROUTES.DASHBOARD;
  }
};
