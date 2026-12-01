import { useState } from "react";
import { Button, Flex, Form, Popover, Tooltip, Typography } from "antd";
import { ChevronDown, Sparkles } from "lucide-react";
import { ICONOS_MATERIA, IconoMateria, sugerirIcono } from "../utils/materias";
import { PALETA } from "../theme";

/**
 * Selector compacto de ícono para una materia: un botón pequeño que abre una cuadrícula.
 * value = nombre del ícono elegido o vacío (automático según el nombre de la materia).
 */
export default function SelectorIcono({ value, onChange, nombreMateria }) {
  const [abierto, setAbierto] = useState(false);
  const sugerido = sugerirIcono(nombreMateria);

  const elegir = (icono) => {
    onChange?.(icono);
    setAbierto(false);
  };

  const cuadricula = (
    <div style={{ width: 296 }}>
      <Flex justify="space-between" align="center" style={{ marginBottom: 8 }}>
        <Typography.Text strong style={{ fontSize: 13 }}>
          Elige un ícono
        </Typography.Text>
        <Button size="small" type="text" icon={<Sparkles size={14} />} onClick={() => elegir(null)}>
          Automático
        </Button>
      </Flex>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: 4 }}>
        {Object.keys(ICONOS_MATERIA).map((clave) => {
          const activo = value === clave || (!value && clave === sugerido);
          return (
            <Tooltip key={clave} title={!value && clave === sugerido ? "Sugerido" : null} mouseEnterDelay={0.4}>
              <button
                type="button"
                onClick={() => elegir(clave)}
                className={`celda-icono${activo ? " activa" : ""}`}
                aria-label={clave}
              >
                <IconoMateria icono={clave} size={17} />
              </button>
            </Tooltip>
          );
        })}
      </div>
    </div>
  );

  return (
    <Popover content={cuadricula} trigger="click" open={abierto} onOpenChange={setAbierto} placement="bottomLeft" arrow={false}>
      <button type="button" className="boton-icono-materia">
        <Flex align="center" justify="center" style={{ width: 28, height: 28, borderRadius: 7, background: PALETA.superficieSuave, border: `1px solid ${PALETA.borde}` }}>
          <IconoMateria materia={nombreMateria} icono={value} size={16} />
        </Flex>
        <span style={{ fontSize: 13 }}>{value ? "Elegido" : "Automático"}</span>
        <ChevronDown size={14} style={{ color: PALETA.textoSuave }} />
      </button>
    </Popover>
  );
}

// Igual, pero toma el nombre de la materia del mismo formulario para sugerir el ícono
export function SelectorIconoForm({ value, onChange }) {
  const form = Form.useFormInstance();
  const nombre = Form.useWatch("nombre", form);
  return <SelectorIcono value={value} onChange={onChange} nombreMateria={nombre} />;
}
