import { theme } from "antd";

// Colores reales de cada modo: grafito sobrio como color principal y arena como acento; nada chillante.
// Para cambiar el color principal basta con modificar "primario" y "degradado" en los dos modos.
const COLORES = {
  claro: {
    primario: "#3f3f46",
    primarioSuave: "#f4f4f5",
    degradado: "linear-gradient(135deg, #18181b 0%, #27272a 55%, #3f3f46 100%)",
    lateral: "#18181b",
    lateralClaro: "#232326",
    exito: "#3f8f5f",
    exitoSuave: "#f1f7f3",
    advertencia: "#b4893a",
    advertenciaSuave: "#fbf7ee",
    error: "#c2410c",
    errorSuave: "#fdf4ef",
    dorado: "#9c8358",
    doradoSuave: "#f7f4ee",
    cian: "#5b6b7a",
    cianSuave: "#f1f4f6",
    fondo: "#f6f6f5",
    superficie: "#ffffff",
    superficieSuave: "#fafaf9",
    borde: "#e7e5e4",
    texto: "#1c1917",
    textoSuave: "#78716c",
  },
  oscuro: {
    primario: "#71717a",
    primarioSuave: "rgba(255,255,255,0.07)",
    degradado: "linear-gradient(135deg, #0f0f11 0%, #1c1c1f 55%, #2a2a2e 100%)",
    lateral: "#0f0f11",
    lateralClaro: "#18181b",
    exito: "#6fbf8b",
    exitoSuave: "rgba(111,191,139,0.12)",
    advertencia: "#d4ae6a",
    advertenciaSuave: "rgba(212,174,106,0.12)",
    error: "#f08a6b",
    errorSuave: "rgba(240,138,107,0.12)",
    dorado: "#c8b08a",
    doradoSuave: "rgba(200,176,138,0.12)",
    cian: "#9fb0bf",
    cianSuave: "rgba(159,176,191,0.12)",
    fondo: "#121214",
    superficie: "#1a1a1d",
    superficieSuave: "#202024",
    borde: "#2c2c31",
    texto: "#ececed",
    textoSuave: "#a1a1aa",
  },
};

// Nombre de la variable CSS de cada color: primarioSuave → --primario-suave
const variable = (clave) => "--" + clave.replace(/[A-Z]/g, (l) => "-" + l.toLowerCase());

// Los componentes usan PALETA.x, que apunta a una variable CSS;
// así al cambiar de tema todo se actualiza sin volver a pintar cada pantalla
export const PALETA = Object.fromEntries(Object.keys(COLORES.claro).map((k) => [k, `var(${variable(k)})`]));

// Escribe las variables del modo elegido en <html>
export function aplicarVariables(oscuro) {
  const raiz = document.documentElement;
  Object.entries(COLORES[oscuro ? "oscuro" : "claro"]).forEach(([k, v]) => raiz.style.setProperty(variable(k), v));
  raiz.dataset.tema = oscuro ? "oscuro" : "claro";
}

// Tema de Ant Design para el modo claro u oscuro
export function crearTema(oscuro) {
  const c = COLORES[oscuro ? "oscuro" : "claro"];
  return {
    algorithm: oscuro ? theme.darkAlgorithm : theme.defaultAlgorithm,
    token: {
      colorPrimary: c.primario,
      colorSuccess: c.exito,
      colorWarning: c.advertencia,
      colorError: c.error,
      colorBgLayout: c.fondo,
      colorBgContainer: c.superficie,
      colorBgElevated: oscuro ? c.superficieSuave : "#ffffff",
      colorText: c.texto,
      colorTextSecondary: c.textoSuave,
      colorBorderSecondary: c.borde,
      colorBorder: oscuro ? "#3a3a40" : "#d6d3d1",
      // Los colores claros que Ant Design calcula a partir del grafito salían grises oscuros
      // (avisos, etiquetas, opciones seleccionadas); aquí se fijan a mano para que se lean bien
      colorPrimaryBg: oscuro ? "rgba(255,255,255,0.08)" : "#f4f4f5",
      colorPrimaryBgHover: oscuro ? "rgba(255,255,255,0.12)" : "#e4e4e7",
      colorPrimaryBorder: oscuro ? "#52525b" : "#d4d4d8",
      colorPrimaryBorderHover: oscuro ? "#71717a" : "#a1a1aa",
      colorPrimaryHover: oscuro ? "#8b8b94" : "#52525b",
      colorPrimaryActive: oscuro ? "#5b5b63" : "#27272a",
      colorPrimaryText: oscuro ? "#e4e4e7" : "#27272a",
      colorPrimaryTextHover: oscuro ? "#ffffff" : "#3f3f46",
      colorLink: oscuro ? "#e4e4e7" : "#27272a",
      colorLinkHover: oscuro ? "#ffffff" : "#52525b",
      controlItemBgActive: oscuro ? "rgba(255,255,255,0.08)" : "#f4f4f5",
      controlItemBgActiveHover: oscuro ? "rgba(255,255,255,0.12)" : "#e4e4e7",
      controlOutline: oscuro ? "rgba(255,255,255,0.12)" : "rgba(39,39,42,0.10)",
      colorInfo: c.cian,
      colorInfoBg: c.cianSuave,
      colorInfoBorder: oscuro ? "rgba(159,176,191,0.3)" : "#d5dde4",
      colorInfoText: oscuro ? "#c7d2dc" : "#3f4c58",
      colorSuccessBg: c.exitoSuave,
      colorSuccessBorder: oscuro ? "rgba(111,191,139,0.3)" : "#cfe5d7",
      colorSuccessText: oscuro ? "#9fd8b2" : "#2f6b47",
      colorWarningBg: c.advertenciaSuave,
      colorWarningBorder: oscuro ? "rgba(212,174,106,0.3)" : "#eadbb9",
      colorWarningText: oscuro ? "#e6c88f" : "#7a5a1e",
      colorErrorBg: c.errorSuave,
      colorErrorBorder: oscuro ? "rgba(240,138,107,0.3)" : "#f2cfbf",
      colorErrorText: oscuro ? "#f5ab93" : "#9a3412",
      borderRadius: 10,
      fontFamily: "'Plus Jakarta Sans', -apple-system, 'Segoe UI', Roboto, sans-serif",
    },
    components: {
      Layout: {
        siderBg: c.lateral,
        triggerBg: c.lateralClaro,
        headerBg: c.superficie,
        headerHeight: 68,
        bodyBg: c.fondo,
        footerBg: "transparent",
      },
      Menu: {
        darkItemBg: c.lateral,
        darkSubMenuItemBg: c.lateral,
        darkItemSelectedBg: "rgba(255,255,255,0.09)",
        darkItemSelectedColor: "#ffffff",
        darkItemColor: "rgba(255,255,255,0.68)",
        darkItemHoverColor: "#ffffff",
        darkItemHoverBg: "rgba(255,255,255,0.06)",
        darkGroupTitleColor: "rgba(255,255,255,0.36)",
        itemBorderRadius: 8,
        itemMarginInline: 12,
        itemHeight: 42,
      },
      Table: {
        headerBg: c.superficieSuave,
        headerColor: c.textoSuave,
        rowHoverBg: c.superficieSuave,
        headerSplitColor: "transparent",
        borderColor: c.borde,
      },
      Card: { headerFontSize: 16 },
      // En modo oscuro el botón principal es claro con texto oscuro, para que resalte
      Button: oscuro
        ? { colorPrimary: "#ececed", colorPrimaryHover: "#ffffff", colorPrimaryActive: "#d4d4d8", primaryColor: "#18181b", primaryShadow: "none" }
        : { primaryShadow: "none" },
    },
  };
}
