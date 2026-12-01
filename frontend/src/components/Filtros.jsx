import { cloneElement, isValidElement } from "react";
import { Button, Empty, Flex, Input, Select, Skeleton, Typography } from "antd";
import { FilterX, Search, SlidersHorizontal } from "lucide-react";
import { PALETA } from "../theme";

/**
 * Barra de búsqueda con filtros para las tablas.
 * filtros: [{ clave, placeholder, icono, opciones: [{ value, label }], ancho }]
 * valores: { clave: valorElegido } y onValores para cambiarlos.
 */
export function BarraFiltros({ texto, onTexto, placeholder, filtros = [], valores = {}, onValores, derecha, total }) {
  const activos = filtros.filter((f) => valores[f.clave] != null).length + (texto ? 1 : 0);

  const limpiar = () => {
    onTexto("");
    onValores?.({});
  };

  return (
    <div style={{ padding: "14px 20px", borderBottom: `1px solid ${PALETA.borde}` }}>
      {/* Arriba: buscador y, a la derecha, estado y total */}
      <Flex justify="space-between" align="center" wrap gap={12}>
        <Input
          allowClear
          prefix={<Search size={16} style={{ color: PALETA.textoSuave }} />}
          placeholder={placeholder}
          style={{ width: 360, maxWidth: "100%" }}
          value={texto}
          onChange={(e) => onTexto(e.target.value)}
        />
        <Flex align="center" gap={16}>
          {derecha}
          {total != null && (
            <Typography.Text type="secondary" style={{ whiteSpace: "nowrap" }}>
              {total} {total === 1 ? "resultado" : "resultados"}
            </Typography.Text>
          )}
        </Flex>
      </Flex>

      {/* Abajo: filtros y botón para limpiarlos */}
      {filtros.length > 0 && (
        <Flex align="center" wrap gap={8} style={{ marginTop: 12 }}>
          <Flex align="center" gap={6} style={{ color: PALETA.textoSuave, fontSize: 13, marginRight: 4 }}>
            <SlidersHorizontal size={15} />
            Filtrar por
          </Flex>
          {filtros.map((f) => (
            <Select
              key={f.clave}
              allowClear
              showSearch
              optionFilterProp="label"
              placeholder={f.placeholder}
              prefix={isValidElement(f.icono) ? cloneElement(f.icono, { size: 15, style: { color: PALETA.textoSuave } }) : null}
              options={f.opciones}
              value={valores[f.clave]}
              onChange={(v) => onValores({ ...valores, [f.clave]: v ?? undefined })}
              style={{ width: f.ancho ?? 190 }}
              popupMatchSelectWidth={false}
              notFoundContent="Sin opciones"
            />
          ))}
          {activos > 0 && (
            <Button type="link" icon={<FilterX size={15} />} onClick={limpiar} style={{ paddingInline: 6 }}>
              Limpiar ({activos})
            </Button>
          )}
        </Flex>
      )}
    </div>
  );
}

// Lo que se muestra cuando la tabla queda vacía: sin resultados (con botón para limpiar) o sin registros
export function TablaVacia({ filtrando, onLimpiar, texto = "Todavía no hay registros" }) {
  return (
    <Empty
      image={Empty.PRESENTED_IMAGE_SIMPLE}
      style={{ padding: "24px 0" }}
      description={
        filtrando ? (
          <Flex vertical align="center" gap={8}>
            <span>No hay resultados con esa búsqueda o filtros</span>
            <Button size="small" icon={<FilterX size={14} />} onClick={onLimpiar}>
              Limpiar filtros
            </Button>
          </Flex>
        ) : (
          texto
        )
      }
    />
  );
}

// Opciones de un filtro a partir de los valores distintos que hay en los datos
export const opcionesDe = (datos, obtener, etiqueta = (v) => v) =>
  [...new Set(datos.map(obtener).filter((v) => v != null && v !== ""))]
    .sort((a, b) => (typeof a === "number" ? a - b : String(a).localeCompare(String(b))))
    .map((v) => ({ value: v, label: String(etiqueta(v)) }));

// Filas "fantasma" mientras llegan los datos la primera vez
export function TablaEsqueleto({ filas = 5 }) {
  return (
    <div aria-busy="true">
      {Array.from({ length: filas }, (_, i) => (
        <div key={i} className="esqueleto-fila" style={{ opacity: 1 - i * 0.15 }}>
          <Skeleton.Avatar active size={36} />
          <Skeleton active title={{ width: "30%" }} paragraph={{ rows: 1, width: "18%" }} style={{ flex: 1 }} />
          <Skeleton.Button active size="small" style={{ width: 80 }} />
          <Skeleton.Button active size="small" style={{ width: 60 }} />
        </div>
      ))}
    </div>
  );
}
