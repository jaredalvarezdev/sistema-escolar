import { createContext, useContext, useLayoutEffect, useState } from "react";
import { ConfigProvider } from "antd";
import esES from "antd/locale/es_ES";
import { Loader2 } from "lucide-react";
import { aplicarVariables, crearTema } from "../theme";

const TemaContext = createContext(null);

// Lee la preferencia guardada; si no hay, usa la del sistema operativo
function temaInicial() {
  try {
    const guardado = localStorage.getItem("tema");
    if (guardado) return guardado === "oscuro";
  } catch {
    // Sin acceso a localStorage: se usa la preferencia del sistema
  }
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
}

// Modo claro u oscuro para toda la app; se recuerda en el navegador
export function TemaProvider({ children }) {
  const [oscuro, setOscuro] = useState(temaInicial);

  // Antes de pintar, para que no se vea un parpadeo de colores
  useLayoutEffect(() => {
    aplicarVariables(oscuro);
  }, [oscuro]);

  const alternar = () => {
    setOscuro((actual) => {
      try {
        localStorage.setItem("tema", actual ? "claro" : "oscuro");
      } catch {
        // Si no se puede guardar, el cambio dura solo esta visita
      }
      return !actual;
    });
  };

  return (
    <TemaContext.Provider value={{ oscuro, alternar }}>
      <ConfigProvider locale={esES} theme={crearTema(oscuro)} spin={{ indicator: <Loader2 className="girar" size={26} /> }}>
        {children}
      </ConfigProvider>
    </TemaContext.Provider>
  );
}

export const useTema = () => useContext(TemaContext);
