import { useState } from "react";
import { Alert, Button, Col, Form, Input, Row, Typography } from "antd";
import { Lock, Mail } from "lucide-react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { mensajeError } from "../api/cliente";
import { PALETA } from "../theme";
import Logo from "../components/Logo";

// Pantalla dividida que comparten Login y Registro: marca a la izquierda, formulario a la derecha
export function PantallaAcceso({ titulo, subtitulo, children }) {
  // Círculos decorativos del panel izquierdo
  const circulo = (tam, arriba, izquierda, opacidad) => ({
    position: "absolute",
    width: tam,
    height: tam,
    borderRadius: "50%",
    top: arriba,
    left: izquierda,
    background: `rgba(255,255,255,${opacidad})`,
  });

  return (
    <Row style={{ minHeight: "100vh" }}>
      <Col
        xs={0}
        lg={11}
        style={{
          position: "relative",
          overflow: "hidden",
          background: PALETA.degradado,
          color: "#fff",
          padding: "56px 64px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div style={circulo(420, -140, "55%", 0.06)} />
        <div style={circulo(260, "62%", -90, 0.05)} />
        <div style={circulo(120, "40%", "70%", 0.07)} />

        <div style={{ position: "relative" }}>
          <Logo size={46} claro />
        </div>

        <div style={{ position: "relative" }}>
          <h1 style={{ fontSize: 42, lineHeight: 1.15, fontWeight: 700, margin: "0 0 16px", letterSpacing: "-0.02em" }}>
            Gestión académica
            <br />
            simple y ordenada
          </h1>
          <p style={{ fontSize: 16, color: "rgba(255,255,255,0.75)", margin: 0, maxWidth: 420 }}>
            Toda la información de tu escuela en un solo lugar.
          </p>
        </div>

        <span style={{ position: "relative", color: "rgba(255,255,255,0.5)", fontSize: 13 }}>© {new Date().getFullYear()} Sistema Escolar</span>
      </Col>

      <Col xs={24} lg={13} style={{ background: PALETA.superficie, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
        <div style={{ width: "100%", maxWidth: 400 }}>
          {/* En pantallas chicas no se ve el panel izquierdo; el logo va arriba del formulario */}
          <div className="logo-movil" style={{ marginBottom: 28 }}>
            <Logo size={40} />
          </div>
          <Typography.Title level={2} style={{ margin: 0, fontWeight: 700 }}>
            {titulo}
          </Typography.Title>
          <Typography.Paragraph type="secondary" style={{ marginBottom: 28 }}>
            {subtitulo}
          </Typography.Paragraph>
          {children}
        </div>
      </Col>
    </Row>
  );
}

export default function Login() {
  const { usuario, login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);

  // Si ya tiene sesión, no muestra el login
  if (usuario) return <Navigate to="/" replace />;

  const entrar = async ({ email, password }) => {
    setCargando(true);
    setError(null);
    try {
      await login(email.trim(), password);
      navigate("/");
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setCargando(false);
    }
  };

  return (
    <PantallaAcceso titulo="Bienvenido" subtitulo="Inicia sesión con tu correo institucional">
      {params.get("expirada") && !error && (
        <Alert type="warning" showIcon title="Tu sesión expiró, inicia sesión de nuevo" style={{ marginBottom: 16 }} />
      )}
      {error && <Alert type="error" showIcon title={error} style={{ marginBottom: 16 }} />}

      <Form layout="vertical" onFinish={entrar} requiredMark={false} size="large">
        <Form.Item
          name="email"
          label="Correo"
          rules={[
            { required: true, message: "Escribe tu correo" },
            { type: "email", message: "El correo no es válido" },
          ]}
        >
          <Input prefix={<Mail size={16} />} placeholder="correo@escuela.edu.mx" />
        </Form.Item>

        <Form.Item name="password" label="Contraseña" rules={[{ required: true, message: "Escribe tu contraseña" }]}>
          <Input.Password prefix={<Lock size={16} />} placeholder="Tu contraseña" />
        </Form.Item>

        <Button type="primary" htmlType="submit" block loading={cargando} style={{ height: 44, fontWeight: 600 }}>
          Iniciar sesión
        </Button>
      </Form>

      <Typography.Paragraph style={{ textAlign: "center", marginTop: 16, marginBottom: 0 }}>
        ¿Eres alumno y no tienes cuenta? <Link to="/registro">Crear cuenta</Link>
      </Typography.Paragraph>
    </PantallaAcceso>
  );
}
