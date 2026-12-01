import { createContext, useContext, useState } from "react";
import api from "../api/cliente";

const AuthContext = createContext(null);

// Guarda la sesión (token y datos del usuario) para toda la app
export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => {
    const guardado = localStorage.getItem("usuario");
    return guardado ? JSON.parse(guardado) : null;
  });

  // Guarda el token aparte y los datos del usuario (nombre, rol, ids)
  const guardarSesion = (data) => {
    const { token, ...datosUsuario } = data;
    localStorage.setItem("token", token);
    localStorage.setItem("usuario", JSON.stringify(datosUsuario));
    setUsuario(datosUsuario);
  };

  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    guardarSesion(data);
  };

  const registrar = async (datos) => {
    const { data } = await api.post("/auth/register", datos);
    guardarSesion(data);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    setUsuario(null);
  };

  return (
    <AuthContext.Provider value={{ usuario, login, registrar, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
