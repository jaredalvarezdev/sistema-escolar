import { useState } from "react";
import { Alert, Avatar, Button, Card, Col, Descriptions, Flex, Form, Input, Row, Tag, Typography } from "antd";
import { Lock, Mail, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import useAvisos from "../hooks/useAvisos";
import api, { mostrarError } from "../api/cliente";
import useDatos from "../hooks/useDatos";
import { ADMIN, ALUMNO, COLOR_ROL, NOMBRE_ROL, PROFESOR, nombreCompleto } from "../utils/constantes";
import { Encabezado, iniciales } from "../components/Comunes";
import { PALETA } from "../theme";
import { Carrera } from "../utils/carreras";

// Perfil (solo lectura) y cambio de la contraseña propia
export default function MiCuenta() {
  const { usuario } = useAuth();
  const message = useAvisos();
  const [form] = Form.useForm();
  const [guardando, setGuardando] = useState(false);

  // Los datos completos vienen de la ficha del alumno o del docente
  const urlFicha =
    usuario.rol === ALUMNO ? `/alumnos/${usuario.alumnoId}` : usuario.rol === PROFESOR ? `/docentes/${usuario.docenteId}` : null;
  const { datos: ficha, cargando } = useDatos(urlFicha, null);
  const nombre = ficha ? nombreCompleto(ficha) : usuario.nombre;

  const datos = [
    { key: "nombre", label: "Nombre completo", children: nombre },
    { key: "email", label: "Correo", children: usuario.email },
  ];
  if (usuario.rol === ALUMNO && ficha) {
    datos.push(
      { key: "matricula", label: "Matrícula", children: ficha.matricula },
      { key: "carrera", label: "Carrera", children: <Carrera nombre={ficha.carrera} /> },
      { key: "semestre", label: "Semestre", children: `${ficha.semestre}°` },
      { key: "telefono", label: "Teléfono", children: ficha.telefono || "—" }
    );
  }
  if (usuario.rol === PROFESOR && ficha) {
    datos.push(
      { key: "empleado", label: "Número de empleado", children: ficha.numeroEmpleado },
      { key: "especialidad", label: "Especialidad", children: ficha.especialidad },
      { key: "telefono", label: "Teléfono", children: ficha.telefono || "—" }
    );
  }

  const cambiarPassword = async ({ passwordActual, passwordNueva }) => {
    setGuardando(true);
    try {
      await api.patch("/usuarios/me/password", { passwordActual, passwordNueva });
      message.success("Contraseña actualizada", "Úsala la próxima vez que inicies sesión.");
      form.resetFields();
    } catch (e) {
      mostrarError(e, message, form);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <>
      <Encabezado titulo="Mi cuenta" descripcion="Consulta tu información y administra tu contraseña" />

      {/* Tarjeta de perfil */}
      <Card style={{ marginBottom: 20 }} styles={{ body: { padding: 0 } }}>
        <div style={{ height: 90, borderRadius: "10px 10px 0 0", background: PALETA.degradado }} />
        <Flex align="flex-start" gap={20} wrap style={{ padding: "0 28px 24px", marginTop: -44 }}>
          <Avatar size={88} style={{ background: PALETA.primario, border: "4px solid #fff", fontSize: 32, fontWeight: 700 }}>
            {iniciales(nombre)}
          </Avatar>
          <div style={{ paddingTop: 54 }}>
            <Typography.Title level={4} style={{ margin: 0 }}>
              {nombre}
            </Typography.Title>
            <Flex align="center" gap={8} wrap>
              <Typography.Text type="secondary">
                <Mail size={16} /> {usuario.email}
              </Typography.Text>
              <Tag variant="filled" color={COLOR_ROL[usuario.rol]}>
                {NOMBRE_ROL[usuario.rol]}
              </Tag>
            </Flex>
          </div>
        </Flex>
      </Card>

      <Row gutter={[20, 20]}>
        <Col xs={24} lg={14}>
          <Card title="Información personal" loading={cargando} style={{ height: "100%" }}>
            <Descriptions bordered column={1} items={datos} />
            {/* El admin puede corregir sus datos en Usuarios; alumno y profesor no */}
            {usuario.rol !== ADMIN && (
              <Typography.Paragraph type="secondary" style={{ marginTop: 16, marginBottom: 0 }}>
                Si algún dato es incorrecto, pide al administrador que lo corrija.
              </Typography.Paragraph>
            )}
          </Card>
        </Col>

        <Col xs={24} lg={10}>
          <Card title={<Flex align="center" gap={8}><ShieldCheck size={18} /> Seguridad</Flex>} style={{ height: "100%" }}>
            <Alert type="info" showIcon title="Usa al menos 8 caracteres." style={{ marginBottom: 20 }} />
            <Form form={form} layout="vertical" onFinish={cambiarPassword} requiredMark={false}>
              <Form.Item name="passwordActual" label="Contraseña actual" rules={[{ required: true, message: "Escribe tu contraseña actual" }]}>
                <Input.Password prefix={<Lock size={16} />} />
              </Form.Item>
              <Form.Item
                name="passwordNueva"
                label="Nueva contraseña"
                rules={[
                  { required: true, message: "Escribe la nueva contraseña" },
                  { min: 8, max: 50, message: "Debe tener entre 8 y 50 caracteres" },
                ]}
              >
                <Input.Password prefix={<Lock size={16} />} />
              </Form.Item>
              <Form.Item
                name="confirmar"
                label="Confirmar nueva contraseña"
                dependencies={["passwordNueva"]}
                rules={[
                  { required: true, message: "Repite la nueva contraseña" },
                  ({ getFieldValue }) => ({
                    validator: (_, valor) =>
                      !valor || valor === getFieldValue("passwordNueva")
                        ? Promise.resolve()
                        : Promise.reject(new Error("Las contraseñas no coinciden")),
                  }),
                ]}
              >
                <Input.Password prefix={<Lock size={16} />} />
              </Form.Item>
              <Button type="primary" htmlType="submit" loading={guardando} block>
                Actualizar contraseña
              </Button>
            </Form>
          </Card>
        </Col>
      </Row>
    </>
  );
}
