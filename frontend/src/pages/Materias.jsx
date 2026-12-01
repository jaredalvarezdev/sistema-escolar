import { Col, Flex, Form, Input, InputNumber, Row, Tag, Typography } from "antd";
import { BookOpen, CalendarClock, Hash } from "lucide-react";
import TablaCrud from "../components/TablaCrud";
import { Persona } from "../components/Comunes";
import { AvatarDetalle, Cifras, Seccion, SeccionForm, SinDatos } from "../components/Detalle";
import { useAuth } from "../context/AuthContext";
import useDatos from "../hooks/useDatos";
import { ADMIN, coincide, nombreCompleto, porId } from "../utils/constantes";
import { PALETA } from "../theme";
import { CuadroMateria, IconoMateria } from "../utils/materias";
import { opcionesDe } from "../components/Filtros";
import { SelectorIconoForm } from "../components/SelectorIcono";

// Grupos abiertos de la materia (se muestran en su panel de detalle)
function GruposMateria({ materiaId }) {
  const grupos = useDatos("/grupos");
  const docentes = useDatos("/docentes?todas=true");
  const docentePorId = porId(docentes.datos);
  const suyos = grupos.datos.filter((g) => g.materiaId === materiaId);

  if (grupos.cargando) return <Typography.Text type="secondary">Cargando...</Typography.Text>;
  if (!suyos.length) return <SinDatos texto="Todavía no hay grupos de esta materia" />;
  return (
    <Flex vertical gap={8}>
      {suyos.map((g) => (
        <Flex key={g.id} justify="space-between" align="center" style={{ padding: "10px 14px", border: `1px solid ${PALETA.borde}`, borderRadius: 10 }}>
          <Persona nombre={docentePorId[g.docenteId] ? nombreCompleto(docentePorId[g.docenteId]) : "—"} detalle={`${g.clave} · Periodo ${g.periodo}`} />
          <Tag>{g.cupoMaximo} lugares</Tag>
        </Flex>
      ))}
    </Flex>
  );
}

// Catálogo de materias: el admin administra, los demás solo consultan
export default function Materias() {
  const { usuario } = useAuth();

  const columnas = [
    {
      title: "Materia",
      sorter: (a, b) => a.nombre.localeCompare(b.nombre),
      render: (_, m) => (
        <Flex align="center" gap={12} style={{ maxWidth: 460 }}>
          <CuadroMateria materia={m.nombre} icono={m.icono} />
          <Flex vertical style={{ minWidth: 0 }}>
            <Typography.Text strong>{m.nombre}</Typography.Text>
            <Typography.Text type="secondary" ellipsis style={{ fontSize: 12 }}>
              {m.descripcion || "Sin descripción"}
            </Typography.Text>
          </Flex>
        </Flex>
      ),
    },
    { title: "Clave", dataIndex: "clave", width: 120, render: (c) => <Tag variant="filled">{c}</Tag> },
    { title: "Semestre", dataIndex: "semestre", width: 110, align: "center", render: (s) => <Tag>{s}°</Tag>, sorter: (a, b) => a.semestre - b.semestre },
    { title: "Créditos", dataIndex: "creditos", width: 100, align: "center" },
    { title: "Horas/semana", dataIndex: "horasSemana", width: 130, align: "center" },
  ];

  const detalle = (m) => ({
    avatar: <AvatarDetalle icono={<IconoMateria materia={m.nombre} icono={m.icono} />} />,
    titulo: m.nombre,
    subtitulo: `Clave ${m.clave}`,
    etiquetas: <Tag variant="filled">{m.semestre}° semestre</Tag>,
    contenido: (
      <>
        <Cifras
          items={[
            { etiqueta: "Créditos", valor: m.creditos },
            { etiqueta: "Semestre", valor: `${m.semestre}°` },
            { etiqueta: "Horas/semana", valor: m.horasSemana },
          ]}
        />
        <Seccion titulo="Descripción">
          <Typography.Paragraph style={{ margin: 0, color: m.descripcion ? PALETA.texto : PALETA.textoSuave }}>
            {m.descripcion || "Sin descripción"}
          </Typography.Paragraph>
        </Seccion>
        <Seccion titulo="Grupos">
          <GruposMateria materiaId={m.id} />
        </Seccion>
      </>
    ),
  });

  const campos = () => (
    <>
      <SeccionForm icono={<BookOpen />} titulo="Información de la materia" descripcion="Clave única, nombre y de qué trata">
        <Row gutter={16}>
          <Col xs={24} md={7}>
            <Form.Item name="clave" label="Clave" rules={[{ required: true, message: "Escribe la clave" }, { max: 20 }]}>
              <Input prefix={<Hash size={15} />} placeholder="MAT101" />
            </Form.Item>
          </Col>
          <Col xs={24} md={11}>
            <Form.Item name="nombre" label="Nombre" rules={[{ required: true, message: "Escribe el nombre" }, { max: 100 }]}>
              <Input placeholder="Cálculo diferencial" />
            </Form.Item>
          </Col>
          <Col xs={24} md={6}>
            <Form.Item name="icono" label="Ícono" tooltip="Se elige solo según el nombre; puedes cambiarlo">
              <SelectorIconoForm />
            </Form.Item>
          </Col>
          <Col xs={24}>
            <Form.Item name="descripcion" label="Descripción" rules={[{ max: 255 }]}>
              <Input.TextArea rows={3} showCount maxLength={255} placeholder="Temas principales de la materia" />
            </Form.Item>
          </Col>
        </Row>
      </SeccionForm>

      <SeccionForm icono={<CalendarClock />} titulo="Carga académica" descripcion="Créditos, semestre en que se cursa y horas por semana">
        <Row gutter={16}>
          <Col xs={24} md={8}>
            <Form.Item name="creditos" label="Créditos" rules={[{ required: true, message: "Requerido" }]}>
              <InputNumber min={1} max={10} style={{ width: "100%" }} placeholder="1 a 10" />
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="semestre" label="Semestre" rules={[{ required: true, message: "Requerido" }]}>
              <InputNumber min={1} max={12} style={{ width: "100%" }} placeholder="1 a 12" />
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="horasSemana" label="Horas por semana" rules={[{ required: true, message: "Requerido" }]}>
              <InputNumber min={1} max={20} style={{ width: "100%" }} placeholder="1 a 20" />
            </Form.Item>
          </Col>
        </Row>
      </SeccionForm>
    </>
  );

  return (
    <TablaCrud
      titulo="Materias"
      descripcion="Catálogo de materias"
      endpoint="/materias"
      nombreSingular="Materia"
      femenino
      icono={<BookOpen />}
      columnas={columnas}
      detalle={detalle}
      campos={campos}
      buscarPor="Buscar por nombre o clave"
      filtros={[
        {
          clave: "semestre",
          placeholder: "Semestre",
          icono: <Hash />,
          ancho: 150,
          opciones: (datos) => opcionesDe(datos, (m) => m.semestre, (v) => `${v}° semestre`),
          aplicar: (m, v) => m.semestre === v,
        },
        {
          clave: "creditos",
          placeholder: "Créditos",
          icono: <CalendarClock />,
          ancho: 150,
          opciones: (datos) => opcionesDe(datos, (m) => m.creditos, (v) => `${v} créditos`),
          aplicar: (m, v) => m.creditos === v,
        },
      ]}
      filtrar={(m, t) => coincide(t, m.clave, m.nombre, m.descripcion)}
      soloLectura={usuario.rol !== ADMIN}
      anchoModal={720}
    />
  );
}
