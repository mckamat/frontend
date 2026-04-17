import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({
  children,
  adminOnly,
}: {
  children: React.ReactNode;
  adminOnly?: boolean;
}) {
  const { auth } = useAuth();
  const loc = useLocation();

  if (!auth.token) {
    return <Navigate to="/giris" state={{ from: loc }} replace />;
  }

  if (adminOnly && auth.kullanici?.rol !== 'Admin') {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
