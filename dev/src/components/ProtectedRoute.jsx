import { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { apiFetch, setAuthToken } from '../utils/api';

export default function ProtectedRoute() {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const location = useLocation();

  useEffect(() => {
    let active = true;

    async function verifySession() {
      try {
        await apiFetch('/api/auth/me', { method: 'GET' });
        if (active) setAuthenticated(true);
      } catch {
        setAuthToken(null);
        if (active) setAuthenticated(false);
      } finally {
        if (active) setLoading(false);
      }
    }

    verifySession();

    return () => {
      active = false;
    };
  }, [location.pathname]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50 dark:bg-stone-900">
        <p className="text-sm text-stone-600 dark:text-stone-300">Verifying session...</p>
      </div>
    );
  }

  return authenticated ? (
    <Outlet />
  ) : (
    <Navigate to="/login" state={{ from: location }} replace />
  );
}