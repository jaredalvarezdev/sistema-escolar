import { useId } from "react";

/**
 * Logotipo propio del sistema.
 * Es una "S" trazada como lomos de libros apilados (Sistema / Escolar)
 * con un separador de libro color arena que cuelga del trazo de arriba.
 * claro = para fondos oscuros (menú lateral, panel del login).
 */
export function LogoMarca({ size = 40, claro = false }) {
  const id = useId();
  const fondoA = claro ? "#3f3f46" : "#27272a";
  const fondoB = claro ? "#27272a" : "#0f0f11";
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-label="Sistema Escolar" role="img" style={{ flexShrink: 0, display: "block" }}>
      <defs>
        <linearGradient id={`${id}-f`} x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop stopColor={fondoA} />
          <stop offset="1" stopColor={fondoB} />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="12" fill={`url(#${id}-f)`} />
      <rect x="0.5" y="0.5" width="47" height="47" rx="11.5" stroke="#ffffff" strokeOpacity="0.08" />
      {/* La "S": tres lomos unidos por curvas */}
      <path
        d="M34.5 14H19.5a5 5 0 0 0 0 10h9a5 5 0 0 1 0 10H13.5"
        stroke="#fafafa"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Separador de libro */}
      <path d="M27.5 9.5h5v11l-2.5-2.2-2.5 2.2v-11Z" fill="#c8b08a" />
    </svg>
  );
}

// Logotipo con el nombre; "claro" para fondos oscuros
export default function Logo({ size = 40, claro = false, subtitulo = "Gestión académica", soloMarca = false }) {
  if (soloMarca) return <LogoMarca size={size} claro={claro} />;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
      <LogoMarca size={size} claro={claro} />
      <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.15, whiteSpace: "nowrap" }}>
        <span style={{ fontWeight: 700, fontSize: size * 0.42, letterSpacing: "-0.02em", color: claro ? "#fafafa" : "var(--texto)" }}>
          Sistema <span style={{ fontWeight: 500, color: claro ? "#c8b08a" : "var(--dorado)" }}>Escolar</span>
        </span>
        {subtitulo && (
          <span style={{ fontSize: 12, fontWeight: 500, color: claro ? "rgba(255,255,255,0.5)" : "var(--texto-suave)" }}>{subtitulo}</span>
        )}
      </div>
    </div>
  );
}
