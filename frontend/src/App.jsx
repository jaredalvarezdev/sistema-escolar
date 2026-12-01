import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import RutaProtegida from "./components/RutaProtegida";
import { PERMISOS } from "./utils/constantes";
import Login from "./pages/Login";
import Registro from "./pages/Registro";
import Inicio from "./pages/Inicio";
import MiCuenta from "./pages/MiCuenta";
import Alumnos from "./pages/Alumnos";
import Docentes from "./pages/Docentes";
import Materias from "./pages/Materias";
import Grupos from "./pages/Grupos";
import Inscripciones from "./pages/Inscripciones";
import Calificaciones from "./pages/Calificaciones";
import Asistencias from "./pages/Asistencias";
import Reportes from "./pages/Reportes";
import Usuarios from "./pages/Usuarios";

// Pantallas con sesión: ruta → componente (los roles salen de PERMISOS)
const PANTALLAS = {
  "/": Inicio,
  "/alumnos": Alumnos,
  "/docentes": Docentes,
  "/materias": Materias,
  "/grupos": Grupos,
  "/inscripciones": Inscripciones,
  "/calificaciones": Calificaciones,
  "/asistencias": Asistencias,
  "/reportes": Reportes,
  "/usuarios": Usuarios,
  "/mi-cuenta": MiCuenta,
};

// Rutas de la aplicación
export default function App() {
  return (
    <Routes>
      {/* Públicas */}
      <Route path="/login" element={<Login />} />
      <Route path="/registro" element={<Registro />} />

      {/* Con sesión: todas dentro del Layout (menú + barra superior) */}
      <Route
        element={
          <RutaProtegida>
            <Layout />
          </RutaProtegida>
        }
      >
        {Object.entries(PANTALLAS).map(([ruta, Pantalla]) => (
          <Route
            key={ruta}
            path={ruta}
            element={
              <RutaProtegida roles={PERMISOS[ruta]}>
                <Pantalla />
              </RutaProtegida>
            }
          />
        ))}
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
