import { cloneElement, isValidElement } from "react";
import { Avatar, Badge, Breadcrumb, Card, Flex, Skeleton, Tag, Typography } from "antd";
import { House } from "lucide-react";
import { Link } from "react-router-dom";
import { PALETA } from "../theme";

// "Juan Pérez López" → "JP"
export const iniciales = (texto = "") =>
  texto
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

// Siempre el mismo color para el mismo nombre
const COLORES_AVATAR = [PALETA.primario, PALETA.dorado, PALETA.cian, PALETA.exito, "#64748b"];
export const colorDe = (texto = "") => COLORES_AVATAR[[...texto].reduce((s, c) => s + c.charCodeAt(0), 0) % COLORES_AVATAR.length];

// Título de la pantalla con ruta de navegación, descripción y botones a la derecha
export function Encabezado({ titulo, descripcion, children }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <Breadcrumb
        style={{ marginBottom: 8 }}
        items={[{ title: <Link to="/" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><House size={14} /> Inicio</Link> }, { title: titulo }]}
      />
      <Flex justify="space-between" align="flex-end" wrap gap={16}>
        <div>
          <Typography.Title level={3} style={{ margin: 0, fontWeight: 700 }}>
            {titulo}
          </Typography.Title>
          {descripcion && (
            <Typography.Text type="secondary" style={{ fontSize: 14 }}>
              {descripcion}
            </Typography.Text>
          )}
        </div>
        <Flex gap={8} wrap>
          {children}
        </Flex>
      </Flex>
    </div>
  );
}

// Avatar con iniciales + nombre + dato secundario (correo, matrícula...)
export function Persona({ nombre, detalle }) {
  return (
    <Flex align="center" gap={12}>
      <Avatar size={36} style={{ background: colorDe(nombre), flexShrink: 0, fontWeight: 600 }}>
        {iniciales(nombre)}
      </Avatar>
      <Flex vertical style={{ lineHeight: 1.35, minWidth: 0 }}>
        <Typography.Text strong>{nombre}</Typography.Text>
        {detalle && (
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            {detalle}
          </Typography.Text>
        )}
      </Flex>
    </Flex>
  );
}

// Punto verde de activo o gris de baja
export function EstadoTag({ activo }) {
  return <Badge status={activo ? "success" : "default"} text={activo ? "Activo" : "Baja"} />;
}

// Calificación en color: rojo si reprueba (menor a 6)
export function CalificacionTag({ valor }) {
  if (valor == null) return <Typography.Text type="secondary">—</Typography.Text>;
  return (
    <Tag variant="filled" color={valor < 6 ? "error" : "success"} style={{ fontWeight: 600, minWidth: 44, textAlign: "center" }}>
      {Number(valor).toFixed(1)}
    </Tag>
  );
}

// Indicador con número grande y un ícono en recuadro de color
export function TarjetaKpi({ titulo, valor, detalle, icono, color = PALETA.primario, fondo = PALETA.primarioSuave, cargando, onClick }) {
  return (
    <Card className={onClick ? "tarjeta-clic" : undefined} onClick={onClick} styles={{ body: { padding: 20 } }}>
      <Flex justify="space-between" align="flex-start" gap={12}>
        <div style={{ minWidth: 0 }}>
          <Typography.Text type="secondary" style={{ fontSize: 13, fontWeight: 500 }}>
            {titulo}
          </Typography.Text>
          {cargando ? (
            <Skeleton.Input active size="small" style={{ display: "block", marginTop: 8 }} />
          ) : (
            <div style={{ fontSize: 28, fontWeight: 700, color: PALETA.texto, lineHeight: 1.3, marginTop: 4 }}>{valor}</div>
          )}
          {detalle && (
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              {detalle}
            </Typography.Text>
          )}
        </div>
        <Flex
          align="center"
          justify="center"
          style={{ width: 48, height: 48, borderRadius: 12, background: fondo, color, fontSize: 22, flexShrink: 0 }}
        >
          {isValidElement(icono) ? cloneElement(icono, { size: 22, strokeWidth: 1.8 }) : icono}
        </Flex>
      </Flex>
    </Card>
  );
}
