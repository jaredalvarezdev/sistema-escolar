import axios from "axios";

// Cliente para todas las peticiones a la API
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8080/api",
});

// Cuántas peticiones van en curso; la barra de carga de arriba escucha este número
let pendientes = 0;
const oyentes = new Set();
const avisarCarga = (cambio) => {
  pendientes = Math.max(0, pendientes + cambio);
  oyentes.forEach((fn) => fn(pendientes));
};
export const escucharCarga = (fn) => {
  oyentes.add(fn);
  return () => oyentes.delete(fn);
};

// Agrega el token a cada petición si hay sesión
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  avisarCarga(1);
  return config;
});

// Si el token venció o no es válido, regresa al login (menos en login y registro)
api.interceptors.response.use(
  (respuesta) => {
    avisarCarga(-1);
    return respuesta;
  },
  (error) => {
    avisarCarga(-1);
    const esAuth = error.config?.url?.includes("/auth/");
    if (error.response?.status === 401 && !esAuth) {
      localStorage.removeItem("token");
      localStorage.removeItem("usuario");
      window.location.href = "/login?expirada=1";
    }
    return Promise.reject(error);
  }
);

// Mensaje de error que manda el GlobalExceptionHandler del backend
export const mensajeError = (error) =>
  error.response?.data?.message || "No se pudo conectar con el servidor";

// Marca en el formulario los errores por campo (400) o muestra el mensaje general
export const mostrarError = (error, message, form) => {
  const campos = error.response?.data?.fieldErrors;
  if (form && campos) {
    form.setFields(Object.entries(campos).map(([name, msg]) => ({ name, errors: [msg] })));
  }
  message.error(mensajeError(error));
};

export default api;
