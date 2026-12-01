import { useState } from "react";
import { Alert, Button, Form, Input, Typography } from "antd";
import { IdCard, Lock, Mail } from "lucide-react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { mensajeError } from "../api/cliente";
import { PantallaAcceso } from "./Login";

// El alumno activa su cuenta con su matrícula y el correo que le dio la escuela
export default function Registro() {
  const { usuario, registrar } = useAuth();
  const navigate = useNavigate();
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);

  if (usuario) return <Navigate to="/" replace />;

  const crear = async ({ matricula, email, password }) => {
    setCargando(true);
    setError(null);
    try {
      await registrar({ matricula: matricula.trim(), email: email.trim(), password });
      navigate("/");
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setCargando(false);
    }
  };

  return (
    <PantallaAcceso titulo="Crear cuenta" subtitulo="Activa tu cuenta de alumno">
      <Alert
        type="info"
        showIcon
        title="Usa tu matrícula y el correo institucional que te dio la escuela."
        style={{ marginBottom: 16 }}
      />
      {error && <Alert type="error" showIcon title={error} style={{ marginBottom: 16 }} />}

      <Form layout="vertical" onFinish={crear} requiredMark={false} size="large">
        <Form.Item name="matricula" label="Matrícula" rules={[{ required: true, message: "Escribe tu matrícula" }]}>
          <Input prefix={<IdCard size={16} />} placeholder="A2026001" />
        </Form.Item>

        <Form.Item
          name="email"
          label="Correo institucional"
          rules={[
            { required: true, message: "Escribe tu correo" },
            { type: "email", message: "El correo no es válido" },
          ]}
        >
          <Input prefix={<Mail size={16} />} placeholder="correo@escuela.edu.mx" />
        </Form.Item>

        <Form.Item
          name="password"
          label="Contraseña"
          rules={[
            { required: true, message: "Escribe una contraseña" },
            { min: 8, max: 50, message: "Debe tener entre 8 y 50 caracteres" },
          ]}
        >
          <Input.Password prefix={<Lock size={16} />} />
        </Form.Item>

        <Form.Item
          name="confirmar"
          label="Confirmar contraseña"
          dependencies={["password"]}
          rules={[
            { required: true, message: "Repite la contraseña" },
            ({ getFieldValue }) => ({
              validator: (_, valor) =>
                !valor || valor === getFieldValue("password")
                  ? Promise.resolve()
                  : Promise.reject(new Error("Las contraseñas no coinciden")),
            }),
          ]}
        >
          <Input.Password prefix={<Lock size={16} />} />
        </Form.Item>

        <Button type="primary" htmlType="submit" block loading={cargando} style={{ height: 44, fontWeight: 600 }}>
          Crear cuenta
        </Button>
      </Form>

      <Typography.Paragraph style={{ textAlign: "center", marginTop: 16, marginBottom: 0 }}>
        ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
      </Typography.Paragraph>
    </PantallaAcceso>
  );
}
