import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Solo deja pasar si hay sesión y, si se indican roles, si el rol está permitido
export default function RutaProtegida({ roles, children }) {
  const { usuario } = useAuth();

  if (!usuario) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(usuario.rol)) return <Navigate to="/" replace />;

  return children;
}
