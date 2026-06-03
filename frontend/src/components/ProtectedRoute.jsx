import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Loader from './Loader';

/**
 * Outlet-based protected route component.
 * Guards child routes based on user role.
 *
 * @param {string} role - Required role ('admin' | 'user'). Defaults to 'admin'.
 *
 * Redirect logic:
 *   - Not authenticated (user === null) → redirect to login page
 *   - Authenticated but wrong role → redirect to that role's dashboard
 *   - Authenticated with correct role → render child routes via <Outlet />
 */
function ProtectedRoute({ role = 'admin' }) {
  const { user, loading, serverDown } = useAuth();

  // Still resolving auth state — show fullscreen loader
  if (loading) return <Loader fullscreen text="" />;

  // Server unreachable but user was already confirmed — hold position
  if (serverDown && user?.role === role) return null;

  // Not authenticated at all — redirect to appropriate login
  if (!user) {
    const loginPath = role === 'user' ? '/login' : '/admin/login';
    return <Navigate to={loginPath} replace />;
  }

  // Authenticated but wrong role — redirect to their own dashboard
  if (user.role !== role) {
    if (user.role === 'admin') return <Navigate to="/admin" replace />;
    if (user.role === 'user')
      return <Navigate to="/portal/dashboard" replace />;
    // Fallback: unknown role → login
    return <Navigate to="/" replace />;
  }

  // Authenticated with correct role — render protected layout/children
  return <Outlet />;
}

export default ProtectedRoute;
