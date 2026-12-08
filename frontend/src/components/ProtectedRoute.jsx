// ProtectedRoute — allows dashboard-first access without forcing login
import { useAuth } from '../context/useAuth';
import { Navigate } from 'react-router-dom';

export default function ProtectedRoute({ children }) {
  const { user } = useAuth();

  return user ? children : <Navigate to="/login" replace />;
}
