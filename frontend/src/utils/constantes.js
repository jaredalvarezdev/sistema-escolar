// Roles del backend
export const ADMIN = "ADMIN";
export const PROFESOR = "PROFESOR";
export const ALUMNO = "ALUMNO";
export const TODOS_LOS_ROLES = [ADMIN, PROFESOR, ALUMNO];

// Quién puede entrar a cada pantalla (se usa en el menú y en las rutas)
export const PERMISOS = {
  "/": TODOS_LOS_ROLES,
  "/alumnos": [ADMIN, PROFESOR],
  "/docentes": [ADMIN],
  "/materias": TODOS_LOS_ROLES,
  "/grupos": TODOS_LOS_ROLES,
  "/inscripciones": [ADMIN],
  "/calificaciones": TODOS_LOS_ROLES,
  "/asistencias": TODOS_LOS_ROLES,
  "/reportes": TODOS_LOS_ROLES,
  "/usuarios": [ADMIN],
  "/mi-cuenta": TODOS_LOS_ROLES,
};

export const NOMBRE_ROL = { ADMIN: "Administrador", PROFESOR: "Profesor", ALUMNO: "Alumno" };
export const COLOR_ROL = { ADMIN: "default", PROFESOR: "default", ALUMNO: "default" };

export const DIAS = [
  { value: "LUNES", label: "Lunes" },
  { value: "MARTES", label: "Martes" },
  { value: "MIERCOLES", label: "Miércoles" },
  { value: "JUEVES", label: "Jueves" },
  { value: "VIERNES", label: "Viernes" },
  { value: "SABADO", label: "Sábado" },
];

// color = etiqueta de Ant Design; paleta = color de las tarjetas (ver theme.js)
export const ESTADOS_ASISTENCIA = {
  PRESENTE: { texto: "Presente", color: "success", paleta: "exito" },
  FALTA: { texto: "Falta", color: "error", paleta: "error" },
  RETARDO: { texto: "Retardo", color: "warning", paleta: "advertencia" },
  JUSTIFICADA: { texto: "Justificada", color: "processing", paleta: "primario" },
};

// "lunes 30 de noviembre" → "Lunes 30 de noviembre"
export const capitalizar = (texto = "") => texto.charAt(0).toUpperCase() + texto.slice(1);

// "Juan" "Pérez" "López" → "Juan Pérez López"
export const nombreCompleto = (p) =>
  p ? [p.nombre, p.apellidoPaterno, p.apellidoMaterno].filter(Boolean).join(" ") : "—";

// Convierte los textos vacíos en null para que el backend no los valide
export const sinVacios = (valores) =>
  Object.fromEntries(
    Object.entries(valores).map(([k, v]) => [k, typeof v === "string" && v.trim() === "" ? null : v])
  );

// Busca un texto en varios campos sin importar mayúsculas
export const coincide = (texto, ...campos) =>
  !texto || campos.some((c) => String(c ?? "").toLowerCase().includes(texto.toLowerCase()));

// Diccionario por id para mostrar nombres en lugar de ids
export const porId = (lista) => Object.fromEntries(lista.map((x) => [x.id, x]));
