import { useState } from "react";
import { Card, Col, Empty, Row, Select, Table, Tabs } from "antd";
import { BookOpen, CalendarDays, FileText, TrendingDown, Trophy, User } from "lucide-react";
import useDatos from "../hooks/useDatos";
import { useAuth } from "../context/AuthContext";
import { ALUMNO, PROFESOR, nombreCompleto, porId } from "../utils/constantes";
import { CalificacionTag, Encabezado, Persona, TarjetaKpi } from "../components/Comunes";
import { PALETA } from "../theme";
import { ConMateria, opcionConMateria } from "../utils/materias";

// Promedio general de una lista de promedios
const promedioGeneral = (lista) => {
  const valores = lista.map((p) => p.promedio).filter((v) => v != null);
  return valores.length ? valores.reduce((a, b) => a + b, 0) / valores.length : null;
};

// Tabla de promedios por grupo (se usa para el alumno y en "Por alumno")
function TablaPromedios({ datos, cargando, materiaDeGrupo }) {
  const columnas = [
    { title: "Materia", render: (_, p) => <ConMateria nombre={materiaDeGrupo(p.grupoId)} icono={materiaDeGrupo.icono?.(p.grupoId)} /> },
    { title: "Grupo", dataIndex: "claveGrupo", width: 110 },
    { title: "Parciales", dataIndex: "totalCalificaciones", width: 100, align: "center" },
    { title: "Promedio", dataIndex: "promedio", width: 100, align: "center", render: (v) => <CalificacionTag valor={v} /> },
  ];
  return (
    <Table
      showSorterTooltip={false}
      rowKey="grupoId"
      columns={columnas}
      dataSource={datos}
      loading={cargando}
      pagination={false}
      locale={{ emptyText: <Empty description="Sin calificaciones" /> }}
    />
  );
}

// Vista del alumno: su promedio por materia
function MiPromedio({ materiaDeGrupo }) {
  const { usuario } = useAuth();
  const { datos, cargando } = useDatos(`/reportes/alumnos/${usuario.alumnoId}/promedio`);
  const general = promedioGeneral(datos);

  return (
    <>
      <Encabezado titulo="Mi promedio" descripcion="Promedio de tus parciales por materia" />
      <Row gutter={[16, 16]}>
        <Col xs={24} md={8}>
          <Row gutter={[20, 20]}>
            <Col span={24}>
              <TarjetaKpi titulo="Promedio general" valor={general != null ? general.toFixed(2) : "—"} detalle="De todas tus materias"
                icono={<Trophy size={16} />} cargando={cargando} />
            </Col>
            <Col span={24}>
              <TarjetaKpi titulo="Materias" valor={datos.length} detalle="Con calificaciones registradas" icono={<BookOpen size={16} />}
                color={PALETA.cian} fondo={PALETA.cianSuave} cargando={cargando} />
            </Col>
          </Row>
        </Col>
        <Col xs={24} md={16}>
          <Card title="Promedio por materia">
            <TablaPromedios datos={datos} cargando={cargando} materiaDeGrupo={materiaDeGrupo} />
          </Card>
        </Col>
      </Row>
    </>
  );
}

// Promedio de un grupo completo
function PorGrupo({ opcionesGrupos }) {
  const [grupoId, setGrupoId] = useState(null);
  const { datos, cargando } = useDatos(grupoId ? `/reportes/grupos/${grupoId}/promedio` : null, null);

  return (
    <>
      <Select
        showSearch
        optionFilterProp="label"
        placeholder="Selecciona un grupo"
        style={{ width: 360, maxWidth: "100%", marginBottom: 16 }}
        options={opcionesGrupos}
        optionRender={opcionConMateria}
        value={grupoId}
        onChange={setGrupoId}
      />
      {grupoId && datos ? (
        <Row gutter={[20, 20]}>
          <Col xs={24} md={12}>
            <TarjetaKpi
              titulo={`Promedio del grupo ${datos.claveGrupo}`}
              valor={datos.promedio != null ? datos.promedio.toFixed(2) : "Sin calificaciones"}
              detalle="Solo alumnos inscritos"
              icono={<Trophy size={16} />}
              color={datos.promedio != null && datos.promedio < 6 ? PALETA.error : PALETA.exito}
              fondo={datos.promedio != null && datos.promedio < 6 ? PALETA.errorSuave : PALETA.exitoSuave}
              cargando={cargando}
            />
          </Col>
          <Col xs={24} md={12}>
            <TarjetaKpi titulo="Calificaciones consideradas" valor={datos.totalCalificaciones} detalle="Parciales registrados"
              icono={<FileText size={16} />} cargando={cargando} />
          </Col>
        </Row>
      ) : (
        <Empty description="Elige un grupo para ver su promedio" />
      )}
    </>
  );
}

// Alumnos con promedio menor a 6
function Reprobados({ opcionesGrupos, materiaDeGrupo, soloMisGrupos }) {
  const [grupoId, setGrupoId] = useState(null);
  const { datos, cargando } = useDatos(grupoId ? `/reportes/reprobados?grupoId=${grupoId}` : "/reportes/reprobados");
  // Al profesor solo se le muestran los reprobados de sus grupos
  const permitidos = new Set(opcionesGrupos.map((o) => o.value));
  const filas = soloMisGrupos ? datos.filter((r) => permitidos.has(r.grupoId)) : datos;

  const columnas = [
    { title: "Alumno", render: (_, r) => <Persona nombre={r.nombreAlumno ?? "—"} detalle={r.matricula} /> },
    { title: "Materia", render: (_, r) => <ConMateria nombre={materiaDeGrupo(r.grupoId)} icono={materiaDeGrupo.icono?.(r.grupoId)} /> },
    { title: "Grupo", dataIndex: "claveGrupo", width: 110 },
    { title: "Parciales", dataIndex: "totalCalificaciones", width: 100, align: "center" },
    { title: "Promedio", dataIndex: "promedio", width: 100, align: "center", render: (v) => <CalificacionTag valor={v} /> },
  ];

  return (
    <>
      <Select
        allowClear
        showSearch
        optionFilterProp="label"
        placeholder="Todos los grupos"
        style={{ width: 360, maxWidth: "100%", marginBottom: 16 }}
        options={opcionesGrupos}
        optionRender={opcionConMateria}
        value={grupoId}
        onChange={(v) => setGrupoId(v ?? null)}
      />
      <Table
        showSorterTooltip={false}
        rowKey={(r) => `${r.alumnoId}-${r.grupoId}`}
        columns={columnas}
        dataSource={filas}
        loading={cargando}
        pagination={{ pageSize: 10 }}
        locale={{ emptyText: <Empty description="No hay alumnos reprobados" /> }}
        scroll={{ x: "max-content" }}
      />
    </>
  );
}

// Promedios de un alumno en todas sus materias
function PorAlumno({ materiaDeGrupo }) {
  const [alumnoId, setAlumnoId] = useState(null);
  const alumnos = useDatos("/alumnos?todas=true");
  const { datos, cargando } = useDatos(alumnoId ? `/reportes/alumnos/${alumnoId}/promedio` : null);
  const opciones = alumnos.datos.map((a) => ({ value: a.id, label: `${a.matricula} · ${nombreCompleto(a)}` }));

  return (
    <>
      <Select
        showSearch
        optionFilterProp="label"
        placeholder="Busca un alumno"
        style={{ width: 360, maxWidth: "100%", marginBottom: 16 }}
        options={opciones}
        value={alumnoId}
        onChange={setAlumnoId}
        loading={alumnos.cargando}
      />
      {alumnoId ? (
        <TablaPromedios datos={datos} cargando={cargando} materiaDeGrupo={materiaDeGrupo} />
      ) : (
        <Empty description="Elige un alumno para ver sus promedios" />
      )}
    </>
  );
}

export default function Reportes() {
  const { usuario } = useAuth();
  const grupos = useDatos("/grupos?todas=true");
  const materias = useDatos("/materias?todas=true");
  const grupoPorId = porId(grupos.datos);
  const materiaPorId = porId(materias.datos);
  const materiaDeGrupo = (grupoId) => materiaPorId[grupoPorId[grupoId]?.materiaId]?.nombre ?? "—";
  // Ícono elegido para la materia del grupo (si el admin eligió uno)
  materiaDeGrupo.icono = (grupoId) => materiaPorId[grupoPorId[grupoId]?.materiaId]?.icono;

  if (usuario.rol === ALUMNO) return <MiPromedio materiaDeGrupo={materiaDeGrupo} />;

  // El profesor solo elige entre sus grupos
  const misGrupos = usuario.rol === PROFESOR ? grupos.datos.filter((g) => g.docenteId === usuario.docenteId) : grupos.datos;
  const opcionesGrupos = misGrupos.map((g) => ({ value: g.id, label: `${g.clave} · ${materiaDeGrupo(g.id)}`, materia: materiaDeGrupo(g.id), icono: materiaDeGrupo.icono(g.id) }));

  return (
    <>
      <Encabezado titulo="Reportes" descripcion="Promedios y alumnos reprobados (promedio menor a 6)" />
      <Card>
        <Tabs
          items={[
            { key: "grupo", label: <span><CalendarDays size={16} /> Promedio por grupo</span>, children: <PorGrupo opcionesGrupos={opcionesGrupos} /> },
            { key: "reprobados", label: <span><TrendingDown size={16} /> Reprobados</span>, children: <Reprobados opcionesGrupos={opcionesGrupos} materiaDeGrupo={materiaDeGrupo} soloMisGrupos={usuario.rol === PROFESOR} /> },
            { key: "alumno", label: <span><User size={16} /> Promedio por alumno</span>, children: <PorAlumno materiaDeGrupo={materiaDeGrupo} /> },
          ]}
        />
      </Card>
    </>
  );
}
