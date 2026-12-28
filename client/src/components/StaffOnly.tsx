import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function StaffOnly({ children }: { children: React.ReactNode }) {
  const { user, loading, isStaff } = useAuth();
  if (loading) return <p className="text-on-surface-variant">Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (!isStaff) return <Navigate to="/liaison" replace />;
  return children;
}

export function AdminOnly({ children }: { children: React.ReactNode }) {
  const { isAdmin, loading } = useAuth();
  if (loading) return <p className="text-on-surface-variant">Loading…</p>;
  if (!isAdmin) return <Navigate to="/" replace />;
  return children;
}

export function LiaisonOnly({ children }: { children: React.ReactNode }) {
  const { user, loading, isLiaison, isAdmin } = useAuth();
  if (loading) return <p className="text-on-surface-variant">Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (!isLiaison && !isAdmin) return <Navigate to="/" replace />;
  return children;
}