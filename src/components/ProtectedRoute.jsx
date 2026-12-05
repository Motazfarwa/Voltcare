import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Spinner } from "./ui";

export default function ProtectedRoute({ children }) {
  const { user, ready } = useAuth();
  if (!ready) return <Spinner />;
  if (!user?.is_admin) return <Navigate to="/admin/login" replace />;
  return children;
}
