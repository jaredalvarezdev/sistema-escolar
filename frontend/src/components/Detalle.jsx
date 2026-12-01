import { cloneElement, isValidElement } from "react";
import { Alert, Button, Drawer, Empty, Flex, Modal, Typography } from "antd";
import { useNavigate } from "react-router-dom";
import { Check, X } from "lucide-react";
import { PALETA } from "../theme";

// Panel lateral para ver el detalle de un registro: encabezado con degradado, secciones y acciones abajo
export function PanelDetalle({ abierto, onCerrar, avatar, titulo, subtitulo, etiquetas, acciones, children }) {
  return (
    <Drawer
      open={abierto}
      onClose={onCerrar}
      size={500}
      closable={false}
      destroyOnHidden
      footer={acciones ? <Flex justify="flex-end" gap={8}>{acciones}</Flex> : null}
      styles={{ body: { padding: 0 }, footer: { padding: "14px 24px" } }}
    >
      {/* Encabezado */}
      <div style={{ background: PALETA.degradado, padding: "16px 20px 60px", position: "relative" }}>
        <Flex justify="flex-end">
          <Button type="text" shape="circle" onClick={onCerrar} icon={<X size={18} color="#fff" />} aria-label="Cerrar" />
        </Flex>
      </div>
      <div style={{ padding: "0 24px", marginTop: -52, position: "relative", zIndex: 1 }}>
        <div>
          <div
            style={{
              width: 84,
              height: 84,
              borderRadius: 20,
              background: PALETA.superficie,
              padding: 4,
              boxShadow: "0 4px 14px rgba(15,23,42,0.12)",
              flexShrink: 0,
            }}
          >
            {avatar}
          </div>
          <div style={{ marginTop: 14, minWidth: 0 }}>
            <Typography.Title level={4} style={{ margin: 0 }} ellipsis>
              {titulo}
            </Typography.Title>
            {subtitulo && <Typography.Text type="secondary">{subtitulo}</Typography.Text>}
          </div>
        </div>
        {etiquetas && (
          <Flex gap={6} wrap style={{ marginTop: 12 }}>
            {etiquetas}
          </Flex>
        )}
      </div>

      <Flex vertical gap={24} style={{ padding: 24 }}>
        {children}
      </Flex>
    </Drawer>
  );
}

// Recuadro de color con un ícono o con iniciales, para el avatar del panel
export function AvatarDetalle({ icono, texto, color = PALETA.primario, chico = false }) {
  return (
    <Flex
      align="center"
      justify="center"
      style={{ width: "100%", height: "100%", borderRadius: chico ? 10 : 16, background: color, color: "#fff", fontSize: chico ? 15 : 28, fontWeight: 700 }}
    >
      {isValidElement(icono) ? cloneElement(icono, { size: chico ? 20 : 34, strokeWidth: 1.6, color: "#fff" }) : texto}
    </Flex>
  );
}

// Sección con título pequeño en mayúsculas
export function Seccion({ titulo, extra, children }) {
  return (
    <div>
      <Flex justify="space-between" align="center" style={{ marginBottom: 10 }}>
        <Typography.Text
          type="secondary"
          style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase" }}
        >
          {titulo}
        </Typography.Text>
        {extra}
      </Flex>
      {children}
    </div>
  );
}

// Lista de datos con ícono: etiqueta arriba, valor abajo
export function ListaDatos({ datos }) {
  return (
    <div style={{ border: `1px solid ${PALETA.borde}`, borderRadius: 12 }}>
      {datos.map((d, i) => (
        <Flex
          key={d.etiqueta}
          align="center"
          gap={14}
          style={{ padding: "12px 16px", borderTop: i ? `1px solid ${PALETA.borde}` : "none" }}
        >
          <Flex
            align="center"
            justify="center"
            style={{ width: 34, height: 34, borderRadius: 9, background: PALETA.primarioSuave, color: PALETA.primario, flexShrink: 0 }}
          >
            {isValidElement(d.icono) ? cloneElement(d.icono, { size: 17 }) : null}
          </Flex>
          <Flex vertical style={{ minWidth: 0 }}>
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              {d.etiqueta}
            </Typography.Text>
            <Typography.Text strong style={{ wordBreak: "break-word" }}>
              {d.valor ?? "—"}
            </Typography.Text>
          </Flex>
        </Flex>
      ))}
    </div>
  );
}

// Fila de números pequeños (créditos, semestre, cupo...)
export function Cifras({ items }) {
  return (
    <Flex gap={12}>
      {items.map((c) => (
        <div
          key={c.etiqueta}
          style={{ flex: 1, padding: "12px 14px", borderRadius: 12, background: PALETA.superficieSuave, border: `1px solid ${PALETA.borde}` }}
        >
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            {c.etiqueta}
          </Typography.Text>
          <div style={{ fontSize: 22, fontWeight: 700, color: PALETA.texto }}>{c.valor}</div>
        </div>
      ))}
    </Flex>
  );
}

export function SinDatos({ texto }) {
  return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={texto} style={{ margin: "8px 0" }} />;
}

// Título de los modales: ícono en recuadro + título + descripción corta
export function TituloModal({ icono, titulo, subtitulo }) {
  return (
    <Flex align="center" gap={12}>
      <Flex
        align="center"
        justify="center"
        style={{ width: 40, height: 40, borderRadius: 10, background: PALETA.primarioSuave, color: PALETA.primario, flexShrink: 0 }}
      >
        {isValidElement(icono) ? cloneElement(icono, { size: 20 }) : null}
      </Flex>
      <Flex vertical style={{ lineHeight: 1.3 }}>
        <span style={{ fontSize: 16, fontWeight: 600 }}>{titulo}</span>
        {subtitulo && (
          <Typography.Text type="secondary" style={{ fontSize: 13, fontWeight: 400 }}>
            {subtitulo}
          </Typography.Text>
        )}
      </Flex>
    </Flex>
  );
}

// Bloque de un formulario: ícono, título y descripción corta arriba y los campos adentro
export function SeccionForm({ icono, titulo, descripcion, children }) {
  return (
    <div style={{ border: `1px solid ${PALETA.borde}`, borderRadius: 14, marginBottom: 16, background: PALETA.superficie }}>
      <Flex align="center" gap={12} style={{ padding: "12px 16px", borderBottom: `1px solid ${PALETA.borde}`, background: PALETA.superficieSuave, borderRadius: "14px 14px 0 0" }}>
        {isValidElement(icono) && (
          <Flex
            align="center"
            justify="center"
            style={{ width: 30, height: 30, borderRadius: 8, background: PALETA.superficie, border: `1px solid ${PALETA.borde}`, color: PALETA.texto, flexShrink: 0 }}
          >
            {cloneElement(icono, { size: 15 })}
          </Flex>
        )}
        <Flex vertical style={{ lineHeight: 1.3 }}>
          <Typography.Text strong style={{ fontSize: 13 }}>
            {titulo}
          </Typography.Text>
          {descripcion && (
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              {descripcion}
            </Typography.Text>
          )}
        </Flex>
      </Flex>
      <div style={{ padding: "16px 16px 0" }}>{children}</div>
    </div>
  );
}

// Franja que dice a quién se está editando (avatar, nombre y dato secundario)
export function ResumenEdicion({ avatar, titulo, subtitulo }) {
  return (
    <Flex align="center" gap={12} style={{ padding: "10px 14px", borderRadius: 12, background: PALETA.superficieSuave, border: `1px dashed ${PALETA.borde}`, marginBottom: 16 }}>
      <div style={{ width: 40, height: 40, flexShrink: 0 }}>{isValidElement(avatar) ? cloneElement(avatar, { chico: true }) : avatar}</div>
      <Flex vertical style={{ minWidth: 0, lineHeight: 1.3 }}>
        <Typography.Text type="secondary" style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600 }}>
          Editando
        </Typography.Text>
        <Typography.Text strong ellipsis>
          {titulo}
        </Typography.Text>
        {subtitulo && (
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            {subtitulo}
          </Typography.Text>
        )}
      </Flex>
    </Flex>
  );
}

// Ventana para registrar o editar: encabezado con ícono, cuerpo con scroll y pie con los botones
export function VentanaForm({ abierto, onCerrar, onGuardar, guardando, icono, titulo, subtitulo, ancho = 640, textoGuardar = "Guardar", nota, children }) {
  return (
    <Modal
      open={abierto}
      onCancel={onCerrar}
      width={ancho}
      destroyOnHidden
      centered
      title={<TituloModal icono={icono} titulo={titulo} subtitulo={subtitulo} />}
      styles={{
        container: { padding: 0, overflow: "hidden" },
        header: { padding: "18px 24px", margin: 0, borderBottom: `1px solid ${PALETA.borde}` },
        body: { padding: "20px 24px 8px", maxHeight: "68vh", overflowY: "auto" },
        footer: { padding: "14px 24px", margin: 0, borderTop: `1px solid ${PALETA.borde}`, background: PALETA.superficieSuave },
      }}
      footer={
        <Flex justify="space-between" align="center" gap={12} wrap>
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            {nota ?? "Los campos marcados como (opcional) pueden quedar vacíos."}
          </Typography.Text>
          <Flex gap={8}>
            <Button onClick={onCerrar}>Cancelar</Button>
            <Button type="primary" loading={guardando} onClick={onGuardar} icon={<Check size={16} />}>
              {textoGuardar}
            </Button>
          </Flex>
        </Flex>
      }
    >
      {children}
    </Modal>
  );
}

// Aviso cuando falta registrar algo antes: explica qué hacer y lleva a la pantalla correcta
export function AvisoFalta({ texto, boton, ruta }) {
  const navegar = useNavigate();
  return (
    <Alert
      type="warning"
      showIcon
      title={texto}
      action={
        <Button size="small" type="primary" onClick={() => navegar(ruta)}>
          {boton}
        </Button>
      }
      style={{ marginBottom: 16 }}
    />
  );
}
