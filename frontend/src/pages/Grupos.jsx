import { Button, Col, Flex, Form, Input, InputNumber, Row, Select, Tag, TimePicker, Tooltip, Typography } from "antd";
import { BookMarked, CalendarDays, Clock, Hash, Layers, Plus, Presentation, Trash2, Users } from "lucide-react";
import dayjs from "dayjs";
import TablaCrud from "../components/TablaCrud";
import { Persona } from "../components/Comunes";
import { AvatarDetalle, AvisoFalta, Cifras, ListaDatos, Seccion, SeccionForm, SinDatos } from "../components/Detalle";
import { PALETA } from "../theme";
import { useAuth } from "../context/AuthContext";
import useDatos from "../hooks/useDatos";
import { ADMIN, DIAS, PROFESOR, coincide, nombreCompleto, porId } from "../utils/constantes";
import { CuadroMateria, IconoMateria, opcionConMateria } from "../utils/materias";
import { opcionesDe } from "../components/Filtros";

const ORDEN_DIA = Object.fromEntries(DIAS.map((d, i) => [d.value, i]));

// Junta los días que tienen la misma hora y aula: "Lun · Mié" 08:00–10:00 · Aula B-201
function HorarioCompacto({ horarios }) {
  const bloques = {};
  [...horarios]
    .sort((a, b) => ORDEN_DIA[a.dia] - ORDEN_DIA[b.dia])
    .forEach((h) => {
      const clave = `${h.horaInicio}-${h.horaFin}-${h.aula}`;
      (bloques[clave] ??= { ...h, dias: [] }).dias.push(DIA_CORTO[h.dia]);
    });
  const lista = Object.values(bloques);
  if (!lista.length) return <Typography.Text type="secondary">Sin horario</Typography.Text>;
  return (
    <Flex vertical gap={6} align="center">
      {lista.map((b) => (
        <Flex
          key={`${b.horaInicio}-${b.aula}-${b.dias.join()}`}
          vertical
          align="center"
          style={{ padding: "5px 12px", borderRadius: 8, background: PALETA.superficieSuave, border: `1px solid ${PALETA.borde}`, minWidth: 190, lineHeight: 1.35 }}
        >
          <span style={{ fontWeight: 600, fontSize: 12 }}>{b.dias.join(" · ")}</span>
          <span style={{ fontSize: 12, color: PALETA.textoSuave }}>
            {b.horaInicio}–{b.horaFin} · Aula {b.aula}
          </span>
        </Flex>
      ))}
    </Flex>
  );
}

const DIA_LARGO = Object.fromEntries(DIAS.map((d) => [d.value, d.label]));
const DIA_CORTO = { LUNES: "Lun", MARTES: "Mar", MIERCOLES: "Mié", JUEVES: "Jue", VIERNES: "Vie", SABADO: "Sáb" };

// Grupos con su materia, docente y horarios; el admin administra, los demás consultan
export default function Grupos() {
  const { usuario } = useAuth();
  const esProfesor = usuario.rol === PROFESOR;
  const materias = useDatos("/materias?todas=true");
  const docentes = useDatos("/docentes?todas=true");
  const materiaPorId = porId(materias.datos);
  const docentePorId = porId(docentes.datos);

  const nombreMateria = (id) => materiaPorId[id]?.nombre ?? "—";
  const nombreDocente = (id) => (docentePorId[id] ? nombreCompleto(docentePorId[id]) : "—");

  const columnas = [
    {
      title: "Grupo",
      sorter: (a, b) => a.clave.localeCompare(b.clave),
      render: (_, g) => (
        <Flex align="center" gap={12}>
          <CuadroMateria materia={nombreMateria(g.materiaId)} icono={materiaPorId[g.materiaId]?.icono} />
          <Flex vertical>
          <Typography.Text strong>{nombreMateria(g.materiaId)}</Typography.Text>
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            {g.clave} · Periodo {g.periodo}
          </Typography.Text>
          </Flex>
        </Flex>
      ),
    },
    // Al profesor no se le muestra la columna de docente porque todos son suyos
    ...(esProfesor ? [] : [{ title: "Docente", dataIndex: "docenteId", render: (id) => <Persona nombre={nombreDocente(id)} /> }]),
    { title: "Cupo", dataIndex: "cupoMaximo", width: 90, align: "center", render: (c) => <Tag>{c} lugares</Tag> },
    {
      title: "Horario",
      dataIndex: "horarios",
      align: "center",
      width: 250,
      render: (horarios = []) => <HorarioCompacto horarios={horarios} />,
    },
  ];

  // En el formulario solo se ofrecen materias y docentes activos
  const opcionesMaterias = materias.datos.filter((m) => m.activo).map((m) => ({ value: m.id, label: `${m.clave} · ${m.nombre}`, materia: m.nombre, icono: m.icono }));
  const opcionesDocentes = docentes.datos.filter((d) => d.activo).map((d) => ({ value: d.id, label: nombreCompleto(d) }));

  const detalle = (g) => {
    const materia = materiaPorId[g.materiaId];
    const horarios = g.horarios ?? [];
    return {
      avatar: <AvatarDetalle icono={<IconoMateria materia={nombreMateria(g.materiaId)} icono={materia?.icono} />} />,
      titulo: nombreMateria(g.materiaId),
      subtitulo: `Grupo ${g.clave} · Periodo ${g.periodo}`,
      etiquetas: materia && <Tag variant="filled">{materia.clave}</Tag>,
      contenido: (
        <>
          <Cifras
            items={[
              { etiqueta: "Cupo", valor: g.cupoMaximo },
              { etiqueta: "Clases/semana", valor: horarios.length },
              { etiqueta: "Créditos", valor: materia?.creditos ?? "—" },
            ]}
          />
          {!esProfesor && (
            <Seccion titulo="Docente">
              <div style={{ padding: "12px 16px", border: `1px solid ${PALETA.borde}`, borderRadius: 12 }}>
                <Persona nombre={nombreDocente(g.docenteId)} detalle={docentePorId[g.docenteId]?.email} />
              </div>
            </Seccion>
          )}
          <Seccion titulo="Horario semanal">
            {horarios.length ? (
              <ListaDatos
                datos={horarios.map((h) => ({
                  icono: <CalendarDays />,
                  etiqueta: `${DIA_LARGO[h.dia] ?? h.dia} · Aula ${h.aula}`,
                  valor: `${h.horaInicio} a ${h.horaFin}`,
                }))}
              />
            ) : (
              <SinDatos texto="Sin horarios" />
            )}
          </Seccion>
        </>
      ),
    };
  };

  const campos = () => (
    <>
      {!opcionesMaterias.length && !materias.cargando && (
        <AvisoFalta texto="No hay materias registradas. Crea una primero." boton="Ir a Materias" ruta="/materias" />
      )}
      {!opcionesDocentes.length && !docentes.cargando && (
        <AvisoFalta texto="No hay docentes registrados. Crea uno primero." boton="Ir a Docentes" ruta="/docentes" />
      )}
      <SeccionForm icono={<Layers />} titulo="Datos del grupo" descripcion="Clave, periodo y cuántos alumnos caben">
        <Row gutter={16}>
          <Col xs={24} md={8}>
            <Form.Item name="clave" label="Clave" rules={[{ required: true, message: "Escribe la clave" }, { max: 30 }]}>
              <Input prefix={<Hash size={15} />} placeholder="3A-PRW" />
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="periodo" label="Periodo" rules={[{ required: true, message: "Escribe el periodo" }, { max: 20 }]}>
              <Input placeholder="2026-2" />
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="cupoMaximo" label="Cupo máximo" rules={[{ required: true, message: "Requerido" }]}>
              <InputNumber min={1} max={50} style={{ width: "100%" }} placeholder="1 a 50" />
            </Form.Item>
          </Col>
        </Row>
      </SeccionForm>

      <SeccionForm icono={<BookMarked />} titulo="Materia y docente" descripcion="Qué se imparte y quién lo imparte">
        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item name="materiaId" label="Materia" rules={[{ required: true, message: "Elige la materia" }]}>
              <Select showSearch optionFilterProp="label" options={opcionesMaterias} optionRender={opcionConMateria} placeholder="Selecciona" notFoundContent="Sin materias" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item name="docenteId" label="Docente" rules={[{ required: true, message: "Elige el docente" }]}>
              <Select showSearch optionFilterProp="label" options={opcionesDocentes} placeholder="Selecciona" notFoundContent="Sin docentes" />
            </Form.Item>
          </Col>
        </Row>
      </SeccionForm>

      <SeccionForm icono={<CalendarDays />} titulo="Horario semanal" descripcion="Agrega una fila por cada día de clase">
        <Form.List
          name="horarios"
          rules={[
            {
              validator: (_, lista) =>
                lista?.length ? Promise.resolve() : Promise.reject(new Error("Agrega al menos un horario")),
            },
          ]}
        >
          {(filas, { add, remove }, { errors }) => (
            <div style={{ paddingBottom: 16 }}>
              {filas.length > 0 && (
                <Row gutter={8} style={{ marginBottom: 6 }}>
                  <Col span={7}><Typography.Text type="secondary" style={{ fontSize: 12 }}>Día</Typography.Text></Col>
                  <Col span={10}><Typography.Text type="secondary" style={{ fontSize: 12 }}>Hora de inicio y fin</Typography.Text></Col>
                  <Col span={5}><Typography.Text type="secondary" style={{ fontSize: 12 }}>Aula</Typography.Text></Col>
                </Row>
              )}
              {filas.map(({ key, name }) => (
                <Row key={key} gutter={8} align="top">
                  <Col span={7}>
                    <Form.Item name={[name, "dia"]} rules={[{ required: true, message: "Día" }]}>
                      <Select options={DIAS} placeholder="Día" />
                    </Form.Item>
                  </Col>
                  <Col span={10}>
                    <Form.Item name={[name, "horas"]} rules={[{ required: true, message: "Horario" }]}>
                      <TimePicker.RangePicker format="HH:mm" minuteStep={15} style={{ width: "100%" }} placeholder={["Inicio", "Fin"]} />
                    </Form.Item>
                  </Col>
                  <Col span={5}>
                    <Form.Item name={[name, "aula"]} rules={[{ required: true, message: "Aula" }]}>
                      <Input placeholder="A-101" />
                    </Form.Item>
                  </Col>
                  <Col span={2}>
                    <Tooltip title="Quitar">
                      <Button type="text" danger icon={<Trash2 size={16} />} onClick={() => remove(name)} />
                    </Tooltip>
                  </Col>
                </Row>
              ))}
              <Button type="dashed" block icon={<Plus size={16} />} onClick={() => add()}>
                Agregar horario
              </Button>
              <Form.ErrorList errors={errors} />
            </div>
          )}
        </Form.List>
      </SeccionForm>
    </>
  );

  return (
    <TablaCrud
      titulo={esProfesor ? "Mis grupos" : "Grupos"}
      descripcion={esProfesor ? "Grupos que tienes asignados" : "Grupos por materia, docente y periodo"}
      endpoint="/grupos"
      nombreSingular="Grupo"
      icono={<Users />}
      columnas={columnas}
      detalle={detalle}
      campos={campos}
      buscarPor="Buscar por materia, clave o docente"
      filtros={[
        {
          clave: "periodo",
          placeholder: "Periodo",
          icono: <CalendarDays />,
          ancho: 150,
          opciones: (datos) => opcionesDe(datos, (g) => g.periodo),
          aplicar: (g, v) => g.periodo === v,
        },
        {
          clave: "materia",
          placeholder: "Materia",
          icono: <BookMarked />,
          ancho: 180,
          opciones: (datos) => opcionesDe(datos.filter((g) => !esProfesor || g.docenteId === usuario.docenteId), (g) => g.materiaId, nombreMateria),
          aplicar: (g, v) => g.materiaId === v,
        },
        ...(esProfesor
          ? []
          : [
              {
                clave: "docente",
                placeholder: "Docente",
                icono: <Presentation />,
                ancho: 180,
                opciones: (datos) => opcionesDe(datos, (g) => g.docenteId, nombreDocente),
                aplicar: (g, v) => g.docenteId === v,
              },
            ]),
        {
          clave: "dia",
          placeholder: "Día de clase",
          icono: <Clock />,
          ancho: 160,
          opciones: DIAS,
          aplicar: (g, v) => (g.horarios ?? []).some((h) => h.dia === v),
        },
      ]}
      // El profesor solo ve los grupos que tiene asignados
      filtrar={(g, t) =>
        (!esProfesor || g.docenteId === usuario.docenteId) &&
        coincide(t, g.clave, g.periodo, nombreMateria(g.materiaId), nombreDocente(g.docenteId))
      }
      // El backend usa horaInicio/horaFin como "HH:mm"; el formulario usa un rango de horas
      aFormulario={(g) => ({
        ...g,
        horarios: (g.horarios ?? []).map((h) => ({
          dia: h.dia,
          aula: h.aula,
          horas: [dayjs(h.horaInicio, "HH:mm"), dayjs(h.horaFin, "HH:mm")],
        })),
      })}
      aPeticion={(v) => ({
        ...v,
        horarios: (v.horarios ?? []).map((h) => ({
          dia: h.dia,
          aula: h.aula,
          horaInicio: h.horas[0].format("HH:mm"),
          horaFin: h.horas[1].format("HH:mm"),
        })),
      })}
      valoresNuevo={{ horarios: [{}] }}
      soloLectura={usuario.rol !== ADMIN}
      anchoModal={760}
    />
  );
}
