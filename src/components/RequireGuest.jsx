import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function RequireGuest({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <div>Checking session...</div>;
  if (user) {
    return <Navigate to="/" replace />;
  }

  return children;
}
