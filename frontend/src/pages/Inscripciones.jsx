import { useState } from "react";
import { Button, Card, Col, Empty, Flex, Form, Popconfirm, Progress, Row, Select, Table, Tag, Tooltip, Typography } from "antd";
import { GraduationCap, Plus, UserMinus, UserPlus } from "lucide-react";
import { SeccionForm, VentanaForm } from "../components/Detalle";
import dayjs from "dayjs";
import useAvisos from "../hooks/useAvisos";
import api, { mostrarError } from "../api/cliente";
import { PALETA } from "../theme";
import useDatos from "../hooks/useDatos";
import { nombreCompleto, porId } from "../utils/constantes";
import { Encabezado, Persona } from "../components/Comunes";
import { opcionConMateria } from "../utils/materias";

/**
 * Inscripciones por grupo (solo admin).
 * Endpoints acordados con Erik:
 *   GET   /inscripciones?grupoId=...
 *   POST  /inscripciones              { alumnoId, grupoId }
 *   PATCH /inscripciones/{id}/baja    cambia el estado a BAJA
 */
export default function Inscripciones() {
  const message = useAvisos();
  const [form] = Form.useForm();
  const [grupoId, setGrupoId] = useState(null);
  const [abierto, setAbierto] = useState(false);
  const [guardando, setGuardando] = useState(false);

  const grupos = useDatos("/grupos");
  const materias = useDatos("/materias?todas=true");
  const alumnos = useDatos("/alumnos?todas=true");
  const inscripciones = useDatos(grupoId ? `/inscripciones?grupoId=${grupoId}` : null);
  const materiaPorId = porId(materias.datos);
  const alumnoPorId = porId(alumnos.datos);
  const grupo = grupos.datos.find((g) => g.id === grupoId);

  const inscritos = inscripciones.datos.filter((i) => i.estado === "INSCRITO");
  const lleno = grupo && inscritos.length >= grupo.cupoMaximo;

  const opcionesGrupos = grupos.datos.map((g) => ({ value: g.id, label: `${g.clave} · ${materiaPorId[g.materiaId]?.nombre ?? ""}`, materia: materiaPorId[g.materiaId]?.nombre, icono: materiaPorId[g.materiaId]?.icono }));
  // Solo alumnos activos que no estén inscritos ya en el grupo
  const yaInscritos = new Set(inscritos.map((i) => i.alumnoId));
  const opcionesAlumnos = alumnos.datos
    .filter((a) => a.activo && !yaInscritos.has(a.id))
    .map((a) => ({ value: a.id, label: `${a.matricula} · ${nombreCompleto(a)}` }));

  const inscribir = async ({ alumnoId }) => {
    setGuardando(true);
    try {
      await api.post("/inscripciones", { alumnoId, grupoId });
      message.success("Alumno inscrito", `Ya forma parte del grupo ${grupo?.clave ?? ""}.`);
      setAbierto(false);
      inscripciones.recargar();
    } catch (e) {
      mostrarError(e, message, form);
    } finally {
      setGuardando(false);
    }
  };

  const darDeBaja = async (inscripcion) => {
    try {
      await api.patch(`/inscripciones/${inscripcion.id}/baja`);
      message.success("Inscripción dada de baja", "El alumno ya no aparece en el grupo.");
      inscripciones.recargar();
    } catch (e) {
      mostrarError(e, message);
    }
  };

  const columnas = [
    {
      title: "Alumno",
      render: (_, i) => <Persona nombre={nombreCompleto(alumnoPorId[i.alumnoId])} detalle={alumnoPorId[i.alumnoId]?.matricula} />,
    },
    {
      title: "Inscrito el",
      dataIndex: "fechaInscripcion",
      width: 140,
      render: (f) => (f ? dayjs(f).format("DD/MM/YYYY") : "—"),
    },
    {
      title: "Estado",
      dataIndex: "estado",
      width: 110,
      render: (e) => (e === "INSCRITO" ? <Tag variant="filled" color="success">Inscrito</Tag> : <Tag variant="filled">Baja</Tag>),
    },
    {
      title: "Acciones",
      width: 100,
      align: "center",
      render: (_, i) =>
        i.estado === "INSCRITO" && (
          <Popconfirm
            title="¿Dar de baja al alumno de este grupo?"
            okText="Dar de baja"
            cancelText="Cancelar"
            okButtonProps={{ danger: true }}
            onConfirm={() => darDeBaja(i)}
          >
            <Tooltip title="Dar de baja">
              <Button type="text" danger icon={<UserMinus size={16} />} />
            </Tooltip>
          </Popconfirm>
        ),
    },
  ];

  return (
    <>
      <Encabezado titulo="Inscripciones" descripcion="Alumnos inscritos en cada grupo">
        <Tooltip title={lleno ? "El grupo ya no tiene cupo" : undefined}>
          <Button type="primary" icon={<Plus size={16} />} disabled={!grupoId || lleno} onClick={() => setAbierto(true)}>
            Inscribir alumno
          </Button>
        </Tooltip>
      </Encabezado>

      <Card styles={{ body: { padding: 0 } }}>
        <Row gutter={16} align="middle" style={{ padding: "16px 20px", borderBottom: `1px solid ${PALETA.borde}`, margin: 0 }}>
          <Col xs={24} md={12}>
            <Select
              showSearch
              optionFilterProp="label"
              placeholder="Selecciona un grupo"
              style={{ width: "100%" }}
              options={opcionesGrupos}
              optionRender={opcionConMateria}
              value={grupoId}
              onChange={setGrupoId}
              loading={grupos.cargando}
            />
          </Col>
          {grupo && (
            <Col xs={24} md={12}>
              <Flex align="center" gap={12}>
                <Typography.Text type="secondary" style={{ whiteSpace: "nowrap" }}>
                  Cupo: {inscritos.length} / {grupo.cupoMaximo}
                </Typography.Text>
                <Progress
                  percent={Math.round((inscritos.length / grupo.cupoMaximo) * 100)}
                  status={lleno ? "exception" : "normal"}
                  showInfo={false}
                />
              </Flex>
            </Col>
          )}
        </Row>

        {grupoId ? (
          <Table
            showSorterTooltip={false}
            rowKey="id"
            columns={columnas}
            dataSource={inscripciones.datos}
            loading={inscripciones.cargando}
            pagination={{ pageSize: 15, showSizeChanger: false, hideOnSinglePage: true, style: { padding: "0 20px" } }}
            locale={{ emptyText: <Empty description="Nadie inscrito en este grupo" /> }}
            scroll={{ x: "max-content" }}
          />
        ) : (
          <Empty style={{ padding: 48 }} description="Elige un grupo para ver sus inscripciones" />
        )}
      </Card>

      <VentanaForm
        abierto={abierto}
        onCerrar={() => setAbierto(false)}
        onGuardar={() => form.submit()}
        guardando={guardando}
        icono={<UserPlus />}
        titulo="Inscribir alumno"
        subtitulo={grupo ? `Grupo ${grupo.clave} · Periodo ${grupo.periodo}` : undefined}
        textoGuardar="Inscribir"
        ancho={520}
        nota="Solo aparecen alumnos activos que no están en el grupo."
      >
        <Form form={form} layout="vertical" onFinish={inscribir} requiredMark={false} preserve={false}>
          <SeccionForm icono={<GraduationCap />} titulo="Alumno" descripcion="Busca por matrícula o nombre">
            <Form.Item name="alumnoId" label="Alumno" rules={[{ required: true, message: "Elige el alumno" }]}>
              <Select showSearch optionFilterProp="label" options={opcionesAlumnos} placeholder="Ej. A2026001 o Juan Pérez" notFoundContent="Sin alumnos disponibles" />
            </Form.Item>
          </SeccionForm>
        </Form>
      </VentanaForm>
    </>
  );
}