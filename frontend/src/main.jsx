import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { App as AntdApp } from "antd";
import dayjs from "dayjs";
import "dayjs/locale/es";
import customParseFormat from "dayjs/plugin/customParseFormat";
import { AuthProvider } from "./context/AuthContext";
import { TemaProvider } from "./context/TemaContext";
import App from "./App";
import BarraCarga from "./components/BarraCarga";
import "./index.css";

// Fechas en español y lectura de horas como "08:00"
dayjs.locale("es");
dayjs.extend(customParseFormat);

// Tema (claro/oscuro) y Ant Design en español, rutas y sesión disponibles en toda la app
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <TemaProvider>
      <AntdApp>
        <BarraCarga />
        <BrowserRouter>
          <AuthProvider>
            <App />
          </AuthProvider>
        </BrowserRouter>
      </AntdApp>
    </TemaProvider>
  </StrictMode>
);
