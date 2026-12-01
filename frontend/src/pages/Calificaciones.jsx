import { useState } from "react";
import { Button, Card, Col, Empty, Flex, Form, Input, InputNumber, Row, Segmented, Select, Table, Tooltip, Typography } from "antd";
import { ClipboardCheck, GraduationCap, MessageSquareText, Pencil, Plus, Search } from "lucide-react";
import { SeccionForm, VentanaForm } from "../components/Detalle";
import useAvisos from "../hooks/useAvisos";
import api, { mostrarError } from "../api/cliente";
import { PALETA } from "../theme";
import useDatos from "../hooks/useDatos";
import { useAuth } from "../context/AuthContext";
import { ALUMNO, PROFESOR, coincide, nombreCompleto, porId } from "../utils/constantes";
import { CalificacionTag, Encabezado, Persona } from "../components/Comunes";
import { ConMateria, opcionConMateria } from "../utils/materias";

const PARCIALES = [1, 2, 3];

// Junta las calificaciones en una fila por alumno (o por grupo) con sus 3 parciales
const agrupar = (calificaciones, campo) => {
  const filas = {};
  calificaciones.forEach((c) => {
    const llave = c[campo];
    filas[llave] ??= { key: llave, [campo]: llave, parciales: {} };
    filas[llave].parciales[c.parcial] = c;
  });
  return Object.values(filas).map((f) => {
    const valores = Object.values(f.parciales).map((c) => c.calificacion);
    const promedio = valores.length ? valores.reduce((a, b) => a + b, 0) / valores.length : null;
    return { ...f, promedio };
  });
};

// Vista del alumno: sus calificaciones por materia
function MisCalificaciones() {
  const { usuario } = useAuth();
  const calificaciones = useDatos(`/calificaciones?alumnoId=${usuario.alumnoId}`);
  const grupos = useDatos("/grupos?todas=true");
  const materias = useDatos("/materias?todas=true");
  const grupoPorId = porId(grupos.datos);
  const materiaPorId = porId(materias.datos);

  const columnas = [
    { title: "Materia", render: (_, f) => <ConMateria nombre={materiaPorId[grupoPorId[f.grupoId]?.materiaId]?.nombre} icono={materiaPorId[grupoPorId[f.grupoId]?.materiaId]?.icono} /> },
    { title: "Grupo", width: 110, render: (_, f) => grupoPorId[f.grupoId]?.clave ?? "—" },
    ...PARCIALES.map((p) => ({
      title: `Parcial ${p}`,
      width: 100,
      align: "center",
      render: (_, f) => <CalificacionTag valor={f.parciales[p]?.calificacion} />,
    })),
    { title: "Promedio", width: 100, align: "center", render: (_, f) => <CalificacionTag valor={f.promedio} /> },
  ];

  return (
    <>
      <Encabezado titulo="Mis calificaciones" descripcion="Tus parciales por materia (6 o más aprueba)" />
      <Card>
        <Table
          showSorterTooltip={false}
          rowKey="key"
          columns={columnas}
          dataSource={agrupar(calificaciones.datos, "grupoId")}
          loading={calificaciones.cargando || grupos.cargando}
          pagination={false}
          locale={{ emptyText: <Empty description="Todavía no tienes calificaciones" /> }}
          scroll={{ x: "max-content" }}
        />
      </Card>
    </>
  );
}

// Vista de admin y profesor: captura por grupo
function CapturaCalificaciones() {
  const { usuario } = useAuth();
  const message = useAvisos();
  const [form] = Form.useForm();
  const [grupoId, setGrupoId] = useState(null);
  const [editando, setEditando] = useState(null); // null = cerrado; { alumnoId, parcial, registro }
  const [guardando, setGuardando] = useState(false);

  const grupos = useDatos("/grupos");
  const materias = useDatos("/materias?todas=true");
  const alumnos = useDatos("/alumnos?todas=true");
  const calificaciones = useDatos(grupoId ? `/calificaciones?grupoId=${grupoId}` : null);
  const materiaPorId = porId(materias.datos);
  const alumnoPorId = porId(alumnos.datos);

  // El profesor solo ve sus grupos
  const misGrupos = usuario.rol === PROFESOR ? grupos.datos.filter((g) => g.docenteId === usuario.docenteId) : grupos.datos;
  const opcionesGrupos = misGrupos.map((g) => ({ value: g.id, label: `${g.clave} · ${materiaPorId[g.materiaId]?.nombre ?? ""}`, materia: materiaPorId[g.materiaId]?.nombre, icono: materiaPorId[g.materiaId]?.icono }));
  const opcionesAlumnos = alumnos.datos
    .filter((a) => a.activo)
    .map((a) => ({ value: a.id, label: `${a.matricula} · ${nombreCompleto(a)}` }));

  // Búsqueda por alumno y filtro de situación (aprobado / en riesgo)
  const [busqueda, setBusqueda] = useState("");
  const [situacion, setSituacion] = useState("todos");
  const filas = (grupoId ? agrupar(calificaciones.datos, "alumnoId") : []).filter((f) => {
    const a = alumnoPorId[f.alumnoId];
    if (busqueda && !coincide(busqueda, a?.matricula, a && nombreCompleto(a))) return false;
    if (situacion === "riesgo") return f.promedio != null && f.promedio < 6;
    if (situacion === "aprobados") return f.promedio != null && f.promedio >= 6;
    return true;
  });

  const abrir = (alumnoId = null, parcial = null, registro = null) => setEditando({ alumnoId, parcial, registro });

  const guardar = async (valores) => {
    setGuardando(true);
    try {
      const cuerpo = { ...valores, grupoId, comentario: valores.comentario || null };
      if (editando.registro) {
        await api.put(`/calificaciones/${editando.registro.id}`, cuerpo);
        message.success("Calificación corregida", "El promedio del alumno se actualizó.");
      } else {
        await api.post("/calificaciones", cuerpo);
        message.success("Calificación registrada", "Ya cuenta para el promedio del alumno.");
      }
      setEditando(null);
      calificaciones.recargar();
    } catch (e) {
      mostrarError(e, message, form);
    } finally {
      setGuardando(false);
    }
  };

  // Celda de un parcial: muestra la calificación y permite capturarla o corregirla
  const celda = (fila, p) => {
    const registro = fila.parciales[p];
    return (
      <Tooltip title={registro ? "Corregir" : "Capturar"}>
        <Button type="text" size="small" onClick={() => abrir(fila.alumnoId, p, registro)}>
          {registro ? <CalificacionTag valor={registro.calificacion} /> : <Pencil size={16} />}
        </Button>
      </Tooltip>
    );
  };

  const columnas = [
    {
      title: "Alumno",
      render: (_, f) => <Persona nombre={nombreCompleto(alumnoPorId[f.alumnoId])} detalle={alumnoPorId[f.alumnoId]?.matricula} />,
      sorter: (a, b) => nombreCompleto(alumnoPorId[a.alumnoId]).localeCompare(nombreCompleto(alumnoPorId[b.alumnoId])),
    },
    ...PARCIALES.map((p) => ({ title: `Parcial ${p}`, width: 100, align: "center", render: (_, f) => celda(f, p) })),
    { title: "Promedio", width: 100, align: "center", render: (_, f) => <CalificacionTag valor={f.promedio} /> },
  ];

  const valoresIniciales = editando && {
    alumnoId: editando.alumnoId ?? undefined,
    parcial: editando.parcial ?? undefined,
    calificacion: editando.registro?.calificacion,
    comentario: editando.registro?.comentario,
  };

  return (
    <>
      <Encabezado titulo="Calificaciones" descripcion="Captura y corrección de parciales por grupo">
        <Button type="primary" icon={<Plus size={16} />} disabled={!grupoId} onClick={() => abrir()}>
          Registrar calificación
        </Button>
      </Encabezado>

      <Card styles={{ body: { padding: 0 } }}>
        <Flex wrap gap={10} align="center" style={{ padding: "14px 20px", borderBottom: `1px solid ${PALETA.borde}` }}>
        <Select
          showSearch
          optionFilterProp="label"
          placeholder="Selecciona un grupo"
          style={{ width: 380, maxWidth: "100%" }}
          options={opcionesGrupos}
              optionRender={opcionConMateria}
          value={grupoId}
          onChange={setGrupoId}
          loading={grupos.cargando}
        />
        {grupoId && (
          <>
            <Input
              allowClear
              prefix={<Search size={16} style={{ color: PALETA.textoSuave }} />}
              placeholder="Buscar alumno"
              style={{ width: 240 }}
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
            <Segmented
              value={situacion}
              onChange={setSituacion}
              options={[
                { value: "todos", label: "Todos" },
                { value: "aprobados", label: "Aprobados" },
                { value: "riesgo", label: "En riesgo" },
              ]}
            />
            <Typography.Text type="secondary" style={{ marginLeft: "auto" }}>
              {filas.length} {filas.length === 1 ? "alumno" : "alumnos"}
            </Typography.Text>
          </>
        )}
        </Flex>
        {grupoId ? (
          <Table
            showSorterTooltip={false}
            rowKey="key"
            columns={columnas}
            dataSource={filas}
            loading={calificaciones.cargando}
            pagination={{ pageSize: 15, showSizeChanger: false, hideOnSinglePage: true, style: { padding: "0 20px" } }}
            locale={{ emptyText: <Empty description="Este grupo todavía no tiene calificaciones" /> }}
            scroll={{ x: "max-content" }}
          />
        ) : (
          <Empty style={{ padding: 48 }} description="Elige un grupo para ver sus calificaciones" />
        )}
      </Card>

      <VentanaForm
        abierto={editando !== null}
        onCerrar={() => setEditando(null)}
        onGuardar={() => form.submit()}
        guardando={guardando}
        icono={editando?.registro ? <Pencil /> : <ClipboardCheck />}
        titulo={editando?.registro ? "Corregir calificación" : "Registrar calificación"}
        subtitulo="Calificación de 0 a 10; menos de 6 es reprobatoria"
        textoGuardar={editando?.registro ? "Guardar cambios" : "Registrar"}
        ancho={560}
        nota="El alumno debe estar inscrito en el grupo."
      >
        <Form form={form} layout="vertical" onFinish={guardar} requiredMark="optional" initialValues={valoresIniciales} preserve={false}>
          <SeccionForm icono={<GraduationCap />} titulo="Alumno y parcial">
            <Form.Item name="alumnoId" label="Alumno" rules={[{ required: true, message: "Elige el alumno" }]}>
              <Select showSearch optionFilterProp="label" options={opcionesAlumnos} disabled={!!editando?.alumnoId} placeholder="Selecciona" />
            </Form.Item>
            <Row gutter={16}>
              <Col xs={24} md={12}>
                <Form.Item name="parcial" label="Parcial" rules={[{ required: true, message: "Elige el parcial" }]}>
                  <Select options={PARCIALES.map((p) => ({ value: p, label: `Parcial ${p}` }))} disabled={!!editando?.parcial} placeholder="Selecciona" />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item name="calificacion" label="Calificación" rules={[{ required: true, message: "Escribe la calificación" }]}>
                  <InputNumber min={0} max={10} step={0.1} style={{ width: "100%" }} placeholder="0.0 a 10.0" />
                </Form.Item>
              </Col>
            </Row>
          </SeccionForm>
          <SeccionForm icono={<MessageSquareText />} titulo="Comentario" descripcion="Nota para el alumno sobre este parcial">
            <Form.Item name="comentario" label="Comentario" rules={[{ max: 255 }]}>
              <Input.TextArea rows={2} showCount maxLength={255} placeholder="Ej. Entregó el proyecto final" />
            </Form.Item>
          </SeccionForm>
        </Form>
      </VentanaForm>
    </>
  );
}

// El alumno ve sus calificaciones; admin y profesor capturan por grupo
export default function Calificaciones() {
  const { usuario } = useAuth();
  return usuario.rol === ALUMNO ? <MisCalificaciones /> : <CapturaCalificaciones />;
}