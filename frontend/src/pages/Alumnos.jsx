import { AutoComplete, Col, DatePicker, Flex, Form, Input, InputNumber, Row, Tag, Typography } from "antd";
import { Cake, GraduationCap, Hash, Mail, Phone, UserRound, Users } from "lucide-react";
import dayjs from "dayjs";
import TablaCrud from "../components/TablaCrud";
import { CalificacionTag, Persona, colorDe, iniciales } from "../components/Comunes";
import { AvatarDetalle, ListaDatos, Seccion, SeccionForm, SinDatos } from "../components/Detalle";
import { useAuth } from "../context/AuthContext";
import useDatos from "../hooks/useDatos";
import { ADMIN, coincide, nombreCompleto } from "../utils/constantes";
import { CARRERAS_SUGERIDAS, Carrera, IconoCarrera } from "../utils/carreras";
import { PALETA } from "../theme";
import { opcionesDe } from "../components/Filtros";

// Promedio del alumno en cada materia (se muestra en su panel de detalle)
function PromediosAlumno({ alumnoId }) {
  const { datos, cargando } = useDatos(`/reportes/alumnos/${alumnoId}/promedio`);
  if (cargando) return <Typography.Text type="secondary">Cargando...</Typography.Text>;
  if (!datos.length) return <SinDatos texto="Todavía no tiene calificaciones" />;
  return (
    <Flex vertical gap={8}>
      {datos.map((p) => (
        <Flex
          key={p.grupoId}
          justify="space-between"
          align="center"
          style={{ padding: "10px 14px", border: `1px solid ${PALETA.borde}`, borderRadius: 10 }}
        >
          <Flex vertical>
            <Typography.Text strong>Grupo {p.claveGrupo}</Typography.Text>
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              {p.totalCalificaciones} {p.totalCalificaciones === 1 ? "parcial" : "parciales"}
            </Typography.Text>
          </Flex>
          <CalificacionTag valor={p.promedio} />
        </Flex>
      ))}
    </Flex>
  );
}

// Catálogo de alumnos: el admin administra, el profesor solo consulta
export default function Alumnos() {
  const { usuario } = useAuth();

  const columnas = [
    {
      title: "Alumno",
      render: (_, a) => <Persona nombre={nombreCompleto(a)} detalle={a.email} />,
      sorter: (a, b) => nombreCompleto(a).localeCompare(nombreCompleto(b)),
    },
    { title: "Matrícula", dataIndex: "matricula", width: 130, sorter: (a, b) => a.matricula.localeCompare(b.matricula) },
    { title: "Carrera", dataIndex: "carrera", render: (c) => <Carrera nombre={c} /> },
    { title: "Semestre", dataIndex: "semestre", width: 110, align: "center", render: (s) => <Tag>{s}°</Tag> },
    { title: "Teléfono", dataIndex: "telefono", render: (t) => t || "—" },
  ];

  const detalle = (a) => {
    const nombre = nombreCompleto(a);
    const edad = a.fechaNacimiento ? dayjs().diff(dayjs(a.fechaNacimiento), "year") : null;
    return {
      avatar: <AvatarDetalle texto={iniciales(nombre)} color={colorDe(nombre)} />,
      titulo: nombre,
      subtitulo: `Matrícula ${a.matricula}`,
      etiquetas: (
        <>
          <Tag variant="filled">{a.semestre}° semestre</Tag>
          <Tag variant="filled" icon={<IconoCarrera carrera={a.carrera} size={12} />}>{a.carrera}</Tag>
        </>
      ),
      contenido: (
        <>
          <Seccion titulo="Datos académicos">
            <ListaDatos
              datos={[
                { icono: <IconoCarrera carrera={a.carrera} />, etiqueta: "Carrera", valor: a.carrera },
                { icono: <Hash />, etiqueta: "Matrícula", valor: a.matricula },
              ]}
            />
          </Seccion>
          <Seccion titulo="Contacto">
            <ListaDatos
              datos={[
                { icono: <Mail />, etiqueta: "Correo institucional", valor: a.email },
                { icono: <Phone />, etiqueta: "Teléfono", valor: a.telefono || "Sin registrar" },
                {
                  icono: <Cake />,
                  etiqueta: "Fecha de nacimiento",
                  valor: a.fechaNacimiento ? `${dayjs(a.fechaNacimiento).format("D [de] MMMM [de] YYYY")} · ${edad} años` : null,
                },
              ]}
            />
          </Seccion>
          <Seccion titulo="Promedios por grupo">
            <PromediosAlumno alumnoId={a.id} />
          </Seccion>
        </>
      ),
    };
  };

  const campos = () => (
    <>
      <SeccionForm icono={<UserRound />} titulo="Datos personales" descripcion="Nombre completo y fecha de nacimiento">
        <Row gutter={16}>
          <Col xs={24} md={8}>
            <Form.Item name="nombre" label="Nombre" rules={[{ required: true, message: "Escribe el nombre" }, { max: 100 }]}>
              <Input placeholder="Juan" />
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="apellidoPaterno" label="Apellido paterno" rules={[{ required: true, message: "Escribe el apellido" }, { max: 100 }]}>
              <Input placeholder="Pérez" />
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="apellidoMaterno" label="Apellido materno" rules={[{ max: 100 }]}>
              <Input placeholder="López" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name="fechaNacimiento" label="Fecha de nacimiento" rules={[{ required: true, message: "Elige la fecha" }]}>
              <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" placeholder="dd/mm/aaaa" disabledDate={(d) => d.isAfter(dayjs())} />
            </Form.Item>
          </Col>
        </Row>
      </SeccionForm>

      <SeccionForm icono={<GraduationCap />} titulo="Datos escolares" descripcion="Matrícula, carrera y semestre actual">
        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item name="matricula" label="Matrícula" rules={[{ required: true, message: "Escribe la matrícula" }, { max: 20 }]}>
              <Input prefix={<Hash size={15} />} placeholder="A2026001" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name="semestre" label="Semestre" rules={[{ required: true, message: "Escribe el semestre" }]}>
              <InputNumber min={1} max={12} style={{ width: "100%" }} placeholder="1 a 12" />
            </Form.Item>
          </Col>
          <Col xs={24}>
            <Form.Item name="carrera" label="Carrera" rules={[{ required: true, message: "Escribe la carrera" }, { max: 100 }]}>
              <AutoComplete
                options={CARRERAS_SUGERIDAS.map((c) => ({ value: c, label: <Carrera nombre={c} /> }))}
                filterOption={(texto, opcion) => opcion.value.toLowerCase().includes(texto.toLowerCase())}
                placeholder="Escribe o elige una carrera"
              />
            </Form.Item>
          </Col>
        </Row>
      </SeccionForm>

      <SeccionForm icono={<Mail />} titulo="Contacto" descripcion="El correo también será su usuario para entrar">
        <Row gutter={16}>
          <Col xs={24} md={14}>
            <Form.Item
              name="email"
              label="Correo institucional"
              rules={[{ required: true, message: "Escribe el correo" }, { type: "email", message: "El correo no es válido" }]}
            >
              <Input prefix={<Mail size={15} />} placeholder="alumno@escuela.edu.mx" />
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
      titulo="Alumnos"
      descripcion="Alumnos inscritos en la escuela"
      endpoint="/alumnos"
      nombreSingular="Alumno"
      icono={<Users />}
      columnas={columnas}
      campos={campos}
      detalle={detalle}
      buscarPor="Buscar por nombre, matrícula o correo"
      filtros={[
        {
          clave: "carrera",
          placeholder: "Carrera",
          icono: <GraduationCap />,
          ancho: 220,
          opciones: (datos) => opcionesDe(datos, (a) => a.carrera),
          aplicar: (a, v) => a.carrera === v,
        },
        {
          clave: "semestre",
          placeholder: "Semestre",
          icono: <Hash />,
          ancho: 150,
          opciones: (datos) => opcionesDe(datos, (a) => a.semestre, (v) => `${v}° semestre`),
          aplicar: (a, v) => a.semestre === v,
        },
      ]}
      filtrar={(a, t) => coincide(t, a.matricula, nombreCompleto(a), a.email, a.carrera)}
      // La fecha llega como texto "2005-03-14" y el DatePicker usa dayjs
      aFormulario={(a) => ({ ...a, fechaNacimiento: a.fechaNacimiento ? dayjs(a.fechaNacimiento) : null })}
      aPeticion={(v) => ({ ...v, fechaNacimiento: v.fechaNacimiento?.format("YYYY-MM-DD") })}
      soloLectura={usuario.rol !== ADMIN}
      anchoModal={760}
    />
  );
}
