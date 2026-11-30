import { Col, Flex, Form, Input, Row, Tag, Typography } from "antd";
import { Briefcase, Hash, IdCard, Mail, Phone, UserRound } from "lucide-react";
import TablaCrud from "../components/TablaCrud";
import { Persona, colorDe, iniciales } from "../components/Comunes";
import { AvatarDetalle, ListaDatos, Seccion, SeccionForm, SinDatos } from "../components/Detalle";
import useDatos from "../hooks/useDatos";
import { coincide, nombreCompleto, porId } from "../utils/constantes";
import { PALETA } from "../theme";
import { CuadroMateria } from "../utils/materias";
import { opcionesDe } from "../components/Filtros";

// Grupos que tiene asignados el docente (se muestran en su panel de detalle)
function GruposDocente({ docenteId }) {
  const grupos = useDatos("/grupos");
  const materias = useDatos("/materias?todas=true");
  const materiaPorId = porId(materias.datos);
  const suyos = grupos.datos.filter((g) => g.docenteId === docenteId);

  if (grupos.cargando) return <Typography.Text type="secondary">Cargando...</Typography.Text>;
  if (!suyos.length) return <SinDatos texto="No tiene grupos asignados" />;
  return (
    <Flex vertical gap={8}>
      {suyos.map((g) => (
        <Flex key={g.id} justify="space-between" align="center" style={{ padding: "10px 14px", border: `1px solid ${PALETA.borde}`, borderRadius: 10 }}>
          <Flex align="center" gap={12}>
            <CuadroMateria materia={materiaPorId[g.materiaId]?.nombre} icono={materiaPorId[g.materiaId]?.icono} tam={32} />
            <Flex vertical>
            <Typography.Text strong>{materiaPorId[g.materiaId]?.nombre ?? "—"}</Typography.Text>
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              {g.clave} · Periodo {g.periodo}
            </Typography.Text>
            </Flex>
          </Flex>
          <Tag>{(g.horarios ?? []).length} clases/semana</Tag>
        </Flex>
      ))}
    </Flex>
  );
}

// Catálogo de docentes (solo admin)
export default function Docentes() {
  const columnas = [
    {
      title: "Docente",
      render: (_, d) => <Persona nombre={nombreCompleto(d)} detalle={d.email} />,
      sorter: (a, b) => nombreCompleto(a).localeCompare(nombreCompleto(b)),
    },
    { title: "No. empleado", dataIndex: "numeroEmpleado", width: 140 },
    { title: "Especialidad", dataIndex: "especialidad", render: (e) => <Tag variant="filled">{e}</Tag> },
    { title: "Teléfono", dataIndex: "telefono", render: (t) => t || "—" },
  ];

  const detalle = (d) => {
    const nombre = nombreCompleto(d);
    return {
      avatar: <AvatarDetalle texto={iniciales(nombre)} color={colorDe(nombre)} />,
      titulo: nombre,
      subtitulo: `Empleado ${d.numeroEmpleado}`,
      etiquetas: <Tag variant="filled">{d.especialidad}</Tag>,
      contenido: (
        <>
          <Seccion titulo="Información laboral">
            <ListaDatos
              datos={[
                { icono: <Hash />, etiqueta: "Número de empleado", valor: d.numeroEmpleado },
                { icono: <Briefcase />, etiqueta: "Especialidad", valor: d.especialidad },
              ]}
            />
          </Seccion>
          <Seccion titulo="Contacto">
            <ListaDatos
              datos={[
                { icono: <Mail />, etiqueta: "Correo", valor: d.email },
                { icono: <Phone />, etiqueta: "Teléfono", valor: d.telefono || "Sin registrar" },
              ]}
            />
          </Seccion>
          <Seccion titulo="Grupos asignados">
            <GruposDocente docenteId={d.id} />
          </Seccion>
        </>
      ),
    };
  };

  const campos = () => (
    <>
      <SeccionForm icono={<UserRound />} titulo="Datos personales" descripcion="Nombre completo del docente">
        <Row gutter={16}>
          <Col xs={24} md={8}>
            <Form.Item name="nombre" label="Nombre" rules={[{ required: true, message: "Escribe el nombre" }, { max: 80 }]}>
              <Input placeholder="Laura" />
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="apellidoPaterno" label="Apellido paterno" rules={[{ required: true, message: "Escribe el apellido" }, { max: 80 }]}>
              <Input placeholder="Gómez" />
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="apellidoMaterno" label="Apellido materno" rules={[{ max: 80 }]}>
              <Input placeholder="Ríos" />
            </Form.Item>
          </Col>
        </Row>
      </SeccionForm>

      <SeccionForm icono={<Briefcase />} titulo="Datos laborales" descripcion="Número de empleado y área que imparte">
        <Row gutter={16}>
          <Col xs={24} md={10}>
            <Form.Item name="numeroEmpleado" label="Número de empleado" rules={[{ required: true, message: "Escribe el número" }, { max: 30 }]}>
              <Input prefix={<Hash size={15} />} placeholder="DOC001" />
            </Form.Item>
          </Col>
          <Col xs={24} md={14}>
            <Form.Item name="especialidad" label="Especialidad" rules={[{ required: true, message: "Escribe la especialidad" }, { max: 100 }]}>
              <Input placeholder="Programación" />
            </Form.Item>
          </Col>
        </Row>
      </SeccionForm>

      <SeccionForm icono={<Mail />} titulo="Contacto" descripcion="El correo también será su usuario para entrar">
        <Row gutter={16}>
          <Col xs={24} md={14}>
            <Form.Item
              name="email"
              label="Correo"
              rules={[{ required: true, message: "Escribe el correo" }, { type: "email", message: "El correo no es válido" }]}
            >
              <Input prefix={<Mail size={15} />} placeholder="docente@escuela.edu.mx" />
            </Form.Item>
          </Col>
          <Col xs={24} md={10}>
            <Form.Item name="telefono" label="Teléfono" rules={[{ pattern: /^\d{10}$/, message: "Deben ser 10 dígitos" }]}>
              <Input prefix={<Phone size={15} />} maxLength={10} placeholder="10 dígitos" />
            </Form.Item>
          </Col>
        </Row>
      </SeccionForm>
    </>
  );

  return (
    <TablaCrud
      titulo="Docentes"
      descripcion="Profesores de la escuela"
      endpoint="/docentes"
      nombreSingular="Docente"
      icono={<IdCard />}
      columnas={columnas}
      campos={campos}
      detalle={detalle}
      buscarPor="Buscar por nombre, número o correo"
      filtros={[
        {
          clave: "especialidad",
          placeholder: "Especialidad",
          icono: <Briefcase />,
          ancho: 210,
          opciones: (datos) => opcionesDe(datos, (d) => d.especialidad),
          aplicar: (d, v) => d.especialidad === v,
        },
      ]}
      filtrar={(d, t) => coincide(t, d.numeroEmpleado, nombreCompleto(d), d.email, d.especialidad)}
      anchoModal={760}
    />
  );
}
