import { createElement } from "react";
import { Flex } from "antd";
import {
  Atom,
  Binary,
  BookMarked,
  BookOpenText,
  BrainCircuit,
  Brain,
  Briefcase,
  Calculator,
  ChartColumnBig,
  CircuitBoard,
  Cloud,
  Code,
  Cpu,
  Database,
  Dna,
  Dumbbell,
  Factory,
  FlaskConical,
  Gavel,
  GitBranch,
  Globe,
  Landmark,
  Languages,
  Leaf,
  Lightbulb,
  Map,
  Megaphone,
  MessagesSquare,
  Microscope,
  Network,
  Palette,
  PenTool,
  Pi,
  Ruler,
  Scale,
  ShieldCheck,
  Sigma,
  Smartphone,
  Terminal,
  TrendingUp,
  Variable,
  Wallet,
  Workflow,
  Wrench,
} from "lucide-react";
import { normalizar } from "./carreras";

// Palabras clave de cada materia y su ícono. Se revisan en orden: las más específicas
// van primero ("Programación web" cae en web antes que en programación).
const REGLAS = [
  { claves: ["inteligencia artificial", "machine learning", "aprendizaje automatico", "ciencia de datos"], icono: BrainCircuit },
  { claves: ["base de datos", "bases de datos", "sql"], icono: Database },
  { claves: ["web", "internet"], icono: Globe },
  { claves: ["movil", "moviles", "android", "ios"], icono: Smartphone },
  { claves: ["nube", "cloud"], icono: Cloud },
  { claves: ["redes", "telecomunicaciones", "comunicacion de datos"], icono: Network },
  { claves: ["seguridad", "ciberseguridad", "criptografia"], icono: ShieldCheck },
  { claves: ["sistemas operativos", "linux", "consola"], icono: Terminal },
  { claves: ["estructura de datos", "estructuras de datos", "grafos"], icono: Workflow },
  { claves: ["algoritmo", "logica computacional", "matematicas discretas"], icono: Binary },
  { claves: ["ingenieria de software", "control de versiones", "metodologias agiles"], icono: GitBranch },
  { claves: ["programacion", "desarrollo", "codigo"], icono: Code },
  { claves: ["arquitectura de computadoras", "microcontroladores", "electronica"], icono: Cpu },
  { claves: ["circuitos", "electrica", "digitales"], icono: CircuitBoard },
  { claves: ["calculo", "integral", "diferencial"], icono: Sigma },
  { claves: ["algebra", "ecuaciones"], icono: Variable },
  { claves: ["geometria", "trigonometria"], icono: Pi },
  { claves: ["estadistica", "probabilidad"], icono: ChartColumnBig },
  { claves: ["matematica"], icono: Sigma },
  { claves: ["fisica", "mecanica", "termodinamica"], icono: Atom },
  { claves: ["quimica"], icono: FlaskConical },
  { claves: ["biologia", "genetica", "anatomia"], icono: Dna },
  { claves: ["ecologia", "ambiental", "sustentab"], icono: Leaf },
  { claves: ["investigacion", "metodologia", "laboratorio"], icono: Microscope },
  { claves: ["contabilidad", "costos", "auditoria"], icono: Calculator },
  { claves: ["finanzas", "presupuesto"], icono: Wallet },
  { claves: ["economia", "macroeconomia", "microeconomia"], icono: TrendingUp },
  { claves: ["administracion", "gestion", "proyectos", "emprendimiento"], icono: Briefcase },
  { claves: ["mercadotecnia", "marketing", "publicidad", "ventas"], icono: Megaphone },
  { claves: ["derecho", "legislacion", "juridic"], icono: Gavel },
  { claves: ["etica", "valores"], icono: Scale },
  { claves: ["filosofia", "psicologia"], icono: Brain },
  { claves: ["historia", "civismo", "ciudadania"], icono: Landmark },
  { claves: ["geografia"], icono: Map },
  { claves: ["ingles", "frances", "aleman", "idioma", "lengua extranjera"], icono: Languages },
  { claves: ["espanol", "redaccion", "lectura", "literatura", "ortografia"], icono: BookOpenText },
  { claves: ["comunicacion", "expresion oral", "habilidades"], icono: MessagesSquare },
  { claves: ["dibujo", "cad", "planos"], icono: Ruler },
  { claves: ["diseno", "arte", "grafico"], icono: Palette },
  { claves: ["ilustracion", "bocetos"], icono: PenTool },
  { claves: ["manufactura", "procesos industriales", "calidad"], icono: Factory },
  { claves: ["taller", "mantenimiento"], icono: Wrench },
  { claves: ["educacion fisica", "deporte"], icono: Dumbbell },
  { claves: ["creatividad", "innovacion"], icono: Lightbulb },
];

// Íconos que el admin puede elegir para una materia. La clave es lo que se guarda en el backend.
export const ICONOS_MATERIA = {
  Code, Globe, Database, Network, Smartphone, Cloud, ShieldCheck, Terminal, Workflow, Binary, GitBranch, BrainCircuit,
  Cpu, CircuitBoard, Sigma, Variable, Pi, ChartColumnBig, Atom, FlaskConical, Dna, Leaf, Microscope, Calculator,
  Wallet, TrendingUp, Briefcase, Megaphone, Gavel, Scale, Brain, Landmark, Map, Languages, BookOpenText, MessagesSquare,
  Ruler, Palette, PenTool, Factory, Wrench, Dumbbell, Lightbulb, BookMarked,
};

// Nombre del ícono que se sugiere según el nombre de la materia (libro si no se reconoce)
export function sugerirIcono(nombre) {
  const texto = normalizar(nombre);
  const regla = REGLAS.find((r) => r.claves.some((c) => texto.includes(c)));
  return regla ? Object.keys(ICONOS_MATERIA).find((k) => ICONOS_MATERIA[k] === regla.icono) : "BookMarked";
}

// Componente de ícono: el que eligió el admin o, si no eligió, el sugerido por el nombre
export function iconoDeMateria(nombre, icono) {
  return ICONOS_MATERIA[icono] ?? ICONOS_MATERIA[sugerirIcono(nombre)] ?? BookMarked;
}

export const IconoMateria = ({ materia, icono, size = 16, ...resto }) =>
  createElement(iconoDeMateria(materia, icono), { size, strokeWidth: 1.8, ...resto });

// Recuadro con el ícono de la materia, para tablas y listas
export function CuadroMateria({ materia, icono, tam = 36 }) {
  return (
    <Flex
      align="center"
      justify="center"
      style={{
        width: tam,
        height: tam,
        borderRadius: tam * 0.28,
        background: "var(--superficie-suave)",
        border: "1px solid var(--borde)",
        color: "var(--texto)",
        flexShrink: 0,
      }}
    >
      <IconoMateria materia={materia} icono={icono} size={Math.round(tam * 0.47)} />
    </Flex>
  );
}

// Para los Select de grupos o materias: cada opción con el ícono de su materia.
// La opción debe traer "materia" (nombre) y, si tiene, "icono".
export const opcionConMateria = (opcion) => (
  <Flex align="center" gap={10}>
    <IconoMateria materia={opcion.data.materia} icono={opcion.data.icono} size={15} style={{ color: "var(--texto-suave)", flexShrink: 0 }} />
    <span>{opcion.label}</span>
  </Flex>
);

// Nombre de la materia con su ícono chico, para columnas de tablas
export function ConMateria({ nombre, icono }) {
  if (!nombre || nombre === "—") return "—";
  return (
    <Flex align="center" gap={10}>
      <CuadroMateria materia={nombre} icono={icono} tam={28} />
      <span>{nombre}</span>
    </Flex>
  );
}
