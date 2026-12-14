import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({
  children,
  requireAdmin = false,
  requireDeposit = false,
}) {
  const { user, token, loading } = useAuth();

  if (loading) {
    return (
      <div className="page-center">
        <div className="card">Loading your AquaTrack session...</div>
      </div>
    );
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && user.role !== 'ADMIN') {
    return <Navigate to="/chat" replace />;
  }

  if (requireDeposit && user.role === 'USER' && !user.depositPaid) {
    return <Navigate to="/deposit" replace />;
  }

  return children;
}
