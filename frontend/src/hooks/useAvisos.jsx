import { App } from "antd";
import { CircleAlert, CircleCheck, CircleX, Info } from "lucide-react";

// Ícono en un círculo de color para cada tipo de aviso
const TIPOS = {
  success: { icono: CircleCheck, color: "var(--exito)", fondo: "var(--exito-suave)" },
  error: { icono: CircleX, color: "var(--error)", fondo: "var(--error-suave)" },
  warning: { icono: CircleAlert, color: "var(--advertencia)", fondo: "var(--advertencia-suave)" },
  info: { icono: Info, color: "var(--cian)", fondo: "var(--cian-suave)" },
};

const TITULO_ERROR = "No se pudo completar";

/**
 * Avisos en la esquina superior derecha con título, descripción, ícono y barra de tiempo.
 * Se usan igual que message de Ant Design:  avisos.success("Alumno registrado", "Ya aparece en la lista")
 * En error, si solo se manda un texto, se usa como descripción con un título general.
 */
export default function useAvisos() {
  const { notification } = App.useApp();

  const mostrar = (tipo, titulo, descripcion) => {
    const { icono: Icono, color, fondo } = TIPOS[tipo];
    // error("mensaje del servidor") → título general + mensaje como descripción
    if (tipo === "error" && descripcion === undefined) {
      descripcion = titulo;
      titulo = TITULO_ERROR;
    }
    notification[tipo]({
      title: titulo,
      description: descripcion,
      placement: "topRight",
      duration: tipo === "error" ? 6 : 3.5,
      showProgress: true,
      pauseOnHover: true,
      className: "aviso",
      icon: (
        <span className="aviso-icono" style={{ color, background: fondo }}>
          <Icono size={18} />
        </span>
      ),
    });
  };

  return {
    success: (titulo, descripcion) => mostrar("success", titulo, descripcion),
    error: (titulo, descripcion) => mostrar("error", titulo, descripcion),
    warning: (titulo, descripcion) => mostrar("warning", titulo, descripcion),
    info: (titulo, descripcion) => mostrar("info", titulo, descripcion),
  };
}
