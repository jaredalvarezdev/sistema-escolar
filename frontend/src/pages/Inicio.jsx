import { Button, Card, Col, Descriptions, Empty, Flex, List, Progress, Row, Tag, Typography } from "antd";
import { BookMarked, ChevronRight, CircleCheck, ClipboardCheck, Clock, GraduationCap, Presentation, TriangleAlert, Trophy, UserRoundX, UsersRound } from "lucide-react";
import { LogoMarca } from "../components/Logo";
import { Carrera, IconoCarrera } from "../utils/carreras";
import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import { useAuth } from "../context/AuthContext";
import useDatos from "../hooks/useDatos";
import { ADMIN, ALUMNO, NOMBRE_ROL, capitalizar, nombreCompleto, porId } from "../utils/constantes";
import { TarjetaKpi } from "../components/Comunes";
import { PALETA } from "../theme";
import { CuadroMateria } from "../utils/materias";

// dayjs().day(): 0 = domingo, 1 = lunes...
const DIA_DE_HOY = [null, "LUNES", "MARTES", "MIERCOLES", "JUEVES", "VIERNES", "SABADO"][dayjs().day()];

const saludo = () => {
  const hora = dayjs().hour();
  if (hora < 12) return "Buenos días";
  if (hora < 19) return "Buenas tardes";
  return "Buenas noches";
};

// Franja de bienvenida
function Bienvenida({ usuario }) {
  return (
    <Card
      style={{ marginBottom: 24, border: "none", background: PALETA.degradado }}
      styles={{ body: { padding: "28px 32px" } }}
    >
      <Flex justify="space-between" align="center" gap={16}>
        <div>
          <Typography.Title level={3} style={{ color: "#fff", margin: 0, fontWeight: 700 }}>
            {saludo()}, {usuario.nombre}
          </Typography.Title>
          <Typography.Text style={{ color: "rgba(255,255,255,0.75)" }}>
            {NOMBRE_ROL[usuario.rol]} · {capitalizar(dayjs().format("dddd D [de] MMMM"))}
          </Typography.Text>
        </div>
        <LogoMarca size={72} claro />
      </Flex>
    </Card>
  );
}

// Clases del día según los horarios de los grupos
function ClasesDeHoy({ grupos, materiaPorId, docentePorId, cargando }) {
  const clases = grupos
    .flatMap((g) => (g.horarios ?? []).filter((h) => h.dia === DIA_DE_HOY).map((h) => ({ ...h, grupo: g })))
    .sort((a, b) => a.horaInicio.localeCompare(b.horaInicio));

  return (
    <Card title="Clases de hoy" extra={<Tag variant="filled">{clases.length} clases</Tag>} style={{ height: "100%" }}>
      <List
        loading={cargando}
        dataSource={clases}
        locale={{ emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No hay clases programadas hoy" /> }}
        renderItem={(c) => (
          <List.Item>
            <Flex align="center" gap={16} style={{ width: "100%" }}>
              <Flex
                vertical
                align="center"
                justify="center"
                style={{ width: 72, padding: "6px 0", borderRadius: 8, background: PALETA.primarioSuave, color: PALETA.primario, flexShrink: 0 }}
              >
                <Clock size={16} />
                <span style={{ fontSize: 12, fontWeight: 600 }}>{c.horaInicio}</span>
              </Flex>
              <CuadroMateria materia={materiaPorId[c.grupo.materiaId]?.nombre} icono={materiaPorId[c.grupo.materiaId]?.icono} />
              <Flex vertical style={{ minWidth: 0, flex: 1 }}>
                <Typography.Text strong ellipsis>
                  {materiaPorId[c.grupo.materiaId]?.nombre ?? "—"}
                </Typography.Text>
                <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                  {c.grupo.clave} · {nombreCompleto(docentePorId[c.grupo.docenteId])}
                </Typography.Text>
              </Flex>
              <Flex vertical align="flex-end">
                <Tag style={{ margin: 0 }}>Aula {c.aula}</Tag>
                <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                  hasta {c.horaFin}
                </Typography.Text>
              </Flex>
            </Flex>
          </List.Item>
        )}
      />
    </Card>
  );
}

// Fila de "Requiere atención": ícono, número, texto y flecha a la pantalla donde se resuelve
function Pendiente({ icono, cantidad, texto, ruta, color, fondo, cargando }) {
  const navigate = useNavigate();
  const resuelto = !cargando && cantidad === 0;
  return (
    <Flex
      align="center"
      gap={14}
      className="tarjeta-clic"
      onClick={() => navigate(ruta)}
      style={{ padding: "12px 14px", borderRadius: 12, border: `1px solid ${PALETA.borde}` }}
    >
      <Flex
        align="center"
        justify="center"
        style={{
          width: 40,
          height: 40,
          borderRadius: 10,
          flexShrink: 0,
          background: resuelto ? PALETA.exitoSuave : fondo,
          color: resuelto ? PALETA.exito : color,
        }}
      >
        {resuelto ? <CircleCheck size={19} /> : icono}
      </Flex>
      <Flex vertical style={{ flex: 1, minWidth: 0, lineHeight: 1.3 }}>
        <span style={{ fontSize: 20, fontWeight: 700, color: PALETA.texto }}>{cargando ? "…" : cantidad}</span>
        <Typography.Text type="secondary" style={{ fontSize: 13 }}>
          {texto}
        </Typography.Text>
      </Flex>
      <ChevronRight size={18} style={{ color: PALETA.textoSuave }} />
    </Flex>
  );
}

// Tarjeta con lo que el admin o el profesor deberían revisar hoy
function RequiereAtencion({ usuario, grupos, alumnos, docentes, materias, misGrupos }) {
  const esAdmin = usuario.rol === ADMIN;
  const reprobados = useDatos("/reportes/reprobados");
  const usuarios = useDatos(esAdmin ? "/usuarios" : null);

  // Alumnos con promedio menor a 6 (el profesor solo cuenta los de sus grupos)
  const idsMisGrupos = new Set(misGrupos.map((g) => g.id));
  const enRiesgo = new Set(reprobados.datos.filter((r) => esAdmin || idsMisGrupos.has(r.grupoId)).map((r) => r.alumnoId)).size;

  const conCuenta = new Set(usuarios.datos.flatMap((u) => [u.alumnoId, u.docenteId]).filter(Boolean));
  const conGrupo = new Set(grupos.datos.map((g) => g.docenteId));
  const materiasConGrupo = new Set(grupos.datos.map((g) => g.materiaId));

  // Próxima clase de hoy del profesor
  const ahora = dayjs().format("HH:mm");
  const siguientes = misGrupos
    .flatMap((g) => (g.horarios ?? []).filter((h) => h.dia === DIA_DE_HOY && h.horaInicio >= ahora))
    .sort((a, b) => a.horaInicio.localeCompare(b.horaInicio));

  const filas = esAdmin
    ? [
        { icono: <TriangleAlert size={19} />, cantidad: enRiesgo, texto: "Alumnos en riesgo de reprobar", ruta: "/reportes", color: PALETA.error, fondo: PALETA.errorSuave, cargando: reprobados.cargando },
        { icono: <UserRoundX size={19} />, cantidad: alumnos.datos.filter((a) => !conCuenta.has(a.id)).length, texto: "Alumnos sin cuenta de acceso", ruta: "/usuarios", color: PALETA.dorado, fondo: PALETA.doradoSuave, cargando: usuarios.cargando || alumnos.cargando },
        { icono: <UserRoundX size={19} />, cantidad: docentes.datos.filter((d) => !conCuenta.has(d.id)).length, texto: "Docentes sin cuenta de acceso", ruta: "/usuarios", color: PALETA.dorado, fondo: PALETA.doradoSuave, cargando: usuarios.cargando || docentes.cargando },
        { icono: <Presentation size={19} />, cantidad: docentes.datos.filter((d) => !conGrupo.has(d.id)).length, texto: "Docentes sin grupo asignado", ruta: "/grupos", color: PALETA.cian, fondo: PALETA.cianSuave, cargando: grupos.cargando || docentes.cargando },
        { icono: <BookMarked size={19} />, cantidad: materias.datos.filter((m) => !materiasConGrupo.has(m.id)).length, texto: "Materias sin grupo abierto", ruta: "/grupos", color: PALETA.primario, fondo: PALETA.primarioSuave, cargando: grupos.cargando || materias.cargando },
      ]
    : [
        { icono: <TriangleAlert size={19} />, cantidad: enRiesgo, texto: "Alumnos en riesgo en tus grupos", ruta: "/reportes", color: PALETA.error, fondo: PALETA.errorSuave, cargando: reprobados.cargando },
        { icono: <Clock size={19} />, cantidad: siguientes.length, texto: siguientes.length ? `Clases restantes hoy · la próxima a las ${siguientes[0].horaInicio}` : "Clases restantes hoy", ruta: "/asistencias", color: PALETA.cian, fondo: PALETA.cianSuave, cargando: grupos.cargando },
        { icono: <ClipboardCheck size={19} />, cantidad: misGrupos.length, texto: "Grupos para capturar calificaciones", ruta: "/calificaciones", color: PALETA.primario, fondo: PALETA.primarioSuave, cargando: grupos.cargando },
      ];

  const pendientes = filas.filter((f) => !f.cargando && f.cantidad > 0).length;

  return (
    <Card
      title="Requiere atención"
      extra={
        <Tag variant="filled" color={pendientes ? "error" : "success"} style={{ margin: 0 }}>
          {pendientes ? `${pendientes} ${pendientes === 1 ? "pendiente" : "pendientes"}` : "Todo en orden"}
        </Tag>
      }
      style={{ height: "100%" }}
    >
      <Flex vertical gap={10}>
        {filas.map((f) => (
          <Pendiente key={f.texto} {...f} />
        ))}
      </Flex>
    </Card>
  );
}

// Promedio del alumno en cada grupo con una barra de avance sobre 10
function MisPromedios({ promedios, cargando }) {
  const navigate = useNavigate();
  return (
    <Card
      title="Mis materias"
      extra={<Button type="link" style={{ padding: 0 }} onClick={() => navigate("/calificaciones")}>Ver calificaciones</Button>}
      style={{ height: "100%" }}
      loading={cargando}
    >
      {promedios.length ? (
        <Flex vertical gap={16}>
          {promedios.map((p) => (
            <div key={p.grupoId}>
              <Flex justify="space-between">
                <Typography.Text strong>Grupo {p.claveGrupo}</Typography.Text>
                <Typography.Text strong style={{ color: p.promedio < 6 ? PALETA.error : PALETA.texto }}>
                  {Number(p.promedio).toFixed(1)}
                </Typography.Text>
              </Flex>
              <Progress
                percent={p.promedio * 10}
                showInfo={false}
                strokeColor={p.promedio < 6 ? "#dc2626" : undefined}
                size="small"
              />
            </div>
          ))}
        </Flex>
      ) : (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Todavía no tienes calificaciones" />
      )}
    </Card>
  );
}

// Panel de admin y profesor
function PanelPersonal({ usuario }) {
  const navigate = useNavigate();
  const esAdmin = usuario.rol === ADMIN;
  const alumnos = useDatos("/alumnos");
  const docentes = useDatos("/docentes");
  const materias = useDatos("/materias");
  const grupos = useDatos("/grupos");
  const materiaPorId = porId(materias.datos);
  const docentePorId = porId(docentes.datos);

  const misGrupos = esAdmin ? grupos.datos : grupos.datos.filter((g) => g.docenteId === usuario.docenteId);

  return (
    <>
      <Row gutter={[20, 20]} style={{ marginBottom: 20 }}>
        <Col xs={24} sm={12} xl={6}>
          <TarjetaKpi titulo="Alumnos activos" valor={alumnos.datos.length} detalle="Inscritos en la escuela" icono={<GraduationCap size={16} />}
            cargando={alumnos.cargando} onClick={() => navigate("/alumnos")} />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          {esAdmin ? (
            <TarjetaKpi titulo="Docentes activos" valor={docentes.datos.length} detalle="Plantilla docente" icono={<Presentation size={16} />}
              color={PALETA.dorado} fondo={PALETA.doradoSuave} cargando={docentes.cargando} onClick={() => navigate("/docentes")} />
          ) : (
            <TarjetaKpi titulo="Clases de hoy" valor={misGrupos.reduce((n, g) => n + (g.horarios ?? []).filter((h) => h.dia === DIA_DE_HOY).length, 0)}
              detalle="Según tus horarios" icono={<Clock size={16} />} color={PALETA.dorado} fondo={PALETA.doradoSuave} cargando={grupos.cargando} />
          )}
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <TarjetaKpi titulo="Materias" valor={materias.datos.length} detalle="En el catálogo" icono={<BookMarked size={16} />}
            color={PALETA.cian} fondo={PALETA.cianSuave} cargando={materias.cargando} onClick={() => navigate("/materias")} />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <TarjetaKpi titulo={esAdmin ? "Grupos activos" : "Mis grupos"} valor={misGrupos.length} detalle="Periodo actual" icono={<UsersRound size={16} />}
            color={PALETA.exito} fondo={PALETA.exitoSuave} cargando={grupos.cargando} onClick={() => navigate("/grupos")} />
        </Col>
      </Row>

      <Row gutter={[20, 20]}>
        <Col xs={24} lg={16}>
          <ClasesDeHoy grupos={misGrupos} materiaPorId={materiaPorId} docentePorId={docentePorId} cargando={grupos.cargando} />
        </Col>
        <Col xs={24} lg={8}>
          <RequiereAtencion usuario={usuario} grupos={grupos} alumnos={alumnos} docentes={docentes} materias={materias} misGrupos={misGrupos} />
        </Col>
      </Row>
    </>
  );
}

// Panel del alumno
function PanelAlumno({ usuario }) {
  const navigate = useNavigate();
  const ficha = useDatos(`/alumnos/${usuario.alumnoId}`, null);
  const promedios = useDatos(`/reportes/alumnos/${usuario.alumnoId}/promedio`);
  const valores = promedios.datos.map((p) => p.promedio).filter((v) => v != null);
  const general = valores.length ? (valores.reduce((a, b) => a + b, 0) / valores.length).toFixed(2) : "—";
  const reprobadas = valores.filter((v) => v < 6).length;

  return (
    <>
      <Row gutter={[20, 20]} style={{ marginBottom: 20 }}>
        <Col xs={24} sm={12} xl={6}>
          <TarjetaKpi titulo="Promedio general" valor={general} detalle="De tus materias" icono={<Trophy size={16} />}
            cargando={promedios.cargando} onClick={() => navigate("/reportes")} />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <TarjetaKpi titulo="Materias cursadas" valor={promedios.datos.length} detalle="Con calificaciones" icono={<BookMarked size={16} />}
            color={PALETA.cian} fondo={PALETA.cianSuave} cargando={promedios.cargando} onClick={() => navigate("/calificaciones")} />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <TarjetaKpi titulo="Materias en riesgo" valor={reprobadas} detalle="Promedio menor a 6" icono={<TriangleAlert size={16} />}
            color={reprobadas ? PALETA.error : PALETA.exito} fondo={reprobadas ? PALETA.errorSuave : PALETA.exitoSuave} cargando={promedios.cargando} />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <TarjetaKpi titulo="Semestre" valor={ficha.datos?.semestre ?? "—"} detalle={ficha.datos?.carrera} icono={<IconoCarrera carrera={ficha.datos?.carrera} />}
            color={PALETA.dorado} fondo={PALETA.doradoSuave} cargando={ficha.cargando} />
        </Col>
      </Row>

      <Row gutter={[20, 20]}>
        <Col xs={24} lg={16}>
          <Card title="Mis datos" loading={ficha.cargando} style={{ height: "100%" }}>
            {ficha.datos && (
              <Descriptions
                bordered
                column={{ xs: 1, md: 2 }}
                items={[
                  { key: "n", label: "Nombre", children: nombreCompleto(ficha.datos) },
                  { key: "m", label: "Matrícula", children: ficha.datos.matricula },
                  { key: "e", label: "Correo", children: ficha.datos.email },
                  { key: "t", label: "Teléfono", children: ficha.datos.telefono || "—" },
                  { key: "c", label: "Carrera", children: <Carrera nombre={ficha.datos.carrera} /> },
                  { key: "s", label: "Semestre", children: ficha.datos.semestre },
                ]}
              />
            )}
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <MisPromedios promedios={promedios.datos} cargando={promedios.cargando} />
        </Col>
      </Row>
    </>
  );
}

export default function Inicio() {
  const { usuario } = useAuth();
  return (
    <>
      <Bienvenida usuario={usuario} />
      {usuario.rol === ALUMNO ? <PanelAlumno usuario={usuario} /> : <PanelPersonal usuario={usuario} />}
    </>
  );
}

