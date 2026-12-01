import { createElement } from "react";
import { Flex, Typography } from "antd";
import {
  Bot,
  Brain,
  Briefcase,
  Calculator,
  ChefHat,
  Code,
  Cog,
  Cpu,
  FlaskConical,
  GraduationCap,
  Factory,
  Globe,
  HardHat,
  HeartPulse,
  Landmark,
  Languages,
  Laptop,
  Leaf,
  Megaphone,
  Palette,
  Plane,
  Ruler,
  Scale,
  Sigma,
  Stethoscope,
  Tractor,
  TrendingUp,
  Zap,
} from "lucide-react";

// Palabras clave de cada carrera y el ícono que le toca. Se revisan en orden,
// así "Ingeniería en Sistemas" cae en Sistemas antes que en la regla general de Ingeniería.
const REGLAS = [
  { claves: ["software", "programacion", "desarrollo"], icono: Code },
  { claves: ["sistemas", "informatica", "computacion", "tecnologias de la informacion", "tic"], icono: Laptop },
  { claves: ["mecatronica", "robotica"], icono: Bot },
  { claves: ["electronica", "telecomunicaciones"], icono: Cpu },
  { claves: ["electrica", "energia"], icono: Zap },
  { claves: ["industrial", "manufactura"], icono: Factory },
  { claves: ["mecanica", "automotriz"], icono: Cog },
  { claves: ["civil", "construccion"], icono: HardHat },
  { claves: ["arquitectura"], icono: Ruler },
  { claves: ["quimica", "farmac", "biotecnologia"], icono: FlaskConical },
  { claves: ["agronomia", "agricola", "veterinaria"], icono: Tractor },
  { claves: ["biologia", "ambiental", "ecologia"], icono: Leaf },
  { claves: ["medicina", "medico"], icono: Stethoscope },
  { claves: ["enfermeria", "nutricion", "salud"], icono: HeartPulse },
  { claves: ["psicologia"], icono: Brain },
  { claves: ["contaduria", "contabilidad", "contador"], icono: Calculator },
  { claves: ["economia", "finanzas", "actuaria"], icono: TrendingUp },
  { claves: ["administracion", "negocios", "empresas"], icono: Briefcase },
  { claves: ["derecho", "juridic", "leyes"], icono: Scale },
  { claves: ["mercadotecnia", "marketing", "comunicacion", "periodismo", "publicidad"], icono: Megaphone },
  { claves: ["diseno", "artes", "animacion"], icono: Palette },
  { claves: ["gastronomia", "culinari"], icono: ChefHat },
  { claves: ["turismo", "hoteleria"], icono: Plane },
  { claves: ["idiomas", "lenguas", "traduccion"], icono: Languages },
  { claves: ["relaciones internacionales", "comercio internacional"], icono: Globe },
  { claves: ["matematicas", "fisica"], icono: Sigma },
  { claves: ["ciencias politicas", "gobierno", "publica"], icono: Landmark },
];

// "Ingeniería en Diseño" → "ingenieria en diseno" para comparar sin acentos ni mayúsculas
export const normalizar = (texto = "") =>
  texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

// Componente de ícono que le corresponde a la carrera (birrete si no se reconoce)
export function iconoDeCarrera(carrera) {
  const texto = normalizar(carrera);
  return REGLAS.find((r) => r.claves.some((c) => texto.includes(c)))?.icono ?? GraduationCap;
}

// Ícono de la carrera ya dibujado, con el tamaño que se pida
export const IconoCarrera = ({ carrera, size = 16 }) => createElement(iconoDeCarrera(carrera), { size, strokeWidth: 1.8 });

// Carrera con su ícono en un recuadro, para tablas y fichas
export function Carrera({ nombre }) {
  if (!nombre) return <Typography.Text type="secondary">—</Typography.Text>;
  return (
    <Flex align="center" gap={8}>
      <Flex
        align="center"
        justify="center"
        style={{ width: 26, height: 26, borderRadius: 7, background: "var(--superficie-suave)", border: "1px solid var(--borde)", color: "var(--texto)", flexShrink: 0 }}
      >
        <IconoCarrera carrera={nombre} size={14} />
      </Flex>
      <span>{nombre}</span>
    </Flex>
  );
}

// Carreras comunes que se sugieren al escribir en el formulario (se puede escribir otra)
export const CARRERAS_SUGERIDAS = [
  "Ingeniería en Sistemas Computacionales",
  "Ingeniería en Software",
  "Ingeniería Industrial",
  "Ingeniería Mecatrónica",
  "Ingeniería Electrónica",
  "Ingeniería Civil",
  "Ingeniería Mecánica",
  "Arquitectura",
  "Contaduría Pública",
  "Administración de Empresas",
  "Derecho",
  "Psicología",
  "Medicina",
  "Enfermería",
  "Mercadotecnia",
  "Diseño Gráfico",
  "Gastronomía",
  "Turismo",
];
