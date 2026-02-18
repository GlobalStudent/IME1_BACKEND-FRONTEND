import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Protects routes: redirects to /login when not logged in.
 * When adminOnly is true, only user_type === 'admin' can access; others redirect to /dashboard.
 */
export function ProtectedRoute({ children, adminOnly = false }) {
  const { isAuthenticated, userType } = useAuth();
  const location = useLocation();
  const isAdmin = userType === 'admin';

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (adminOnly && !isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
