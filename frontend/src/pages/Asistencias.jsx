import { useState } from "react";
import {
  Button,
  Card,
  Col,
  DatePicker,
  Empty,
  Input,
  Row,
  Select,
  Table,
  Tag,
} from "antd";
import { CircleCheck, CircleX, Clock, FileCheck, Save } from "lucide-react";
import dayjs from "dayjs";
import useAvisos from "../hooks/useAvisos";
import api, { mostrarError } from "../api/cliente";
import useDatos from "../hooks/useDatos";
import { useAuth } from "../context/AuthContext";
import {
  ALUMNO,
  ESTADOS_ASISTENCIA,
  PROFESOR,
  nombreCompleto,
  porId,
} from "../utils/constantes";
import { Encabezado, Persona, TarjetaKpi } from "../components/Comunes";
import { PALETA } from "../theme";
import { ConMateria, opcionConMateria } from "../utils/materias";

/**
 * Endpoints acordados con Erik:
 *   GET  /asistencias?grupoId=...&fecha=AAAA-MM-DD   pase de lista de un día
 *   GET  /asistencias?alumnoId=...                   asistencias de un alumno
 *   POST /asistencias       { alumnoId, grupoId, fecha, estado, observacion }
 *   PUT  /asistencias/{id}  mismo cuerpo, para corregir
 */

const ICONOS = {
  PRESENTE: <CircleCheck size={16} />,
  FALTA: <CircleX size={16} />,
  RETARDO: <Clock size={16} />,
  JUSTIFICADA: <FileCheck size={16} />,
};

const ICONOS_CHICOS = {
  PRESENTE: <CircleCheck size={14} />,
  FALTA: <CircleX size={14} />,
  RETARDO: <Clock size={14} />,
  JUSTIFICADA: <FileCheck size={14} />,
};

// Cuatro botones del mismo ancho; el elegido toma el color de su estado
function SelectorAsistencia({ valor, onChange }) {
  return (
    <div className="selector-asistencia" role="radiogroup">
      {Object.entries(ESTADOS_ASISTENCIA).map(([clave, e]) => {
        const activo = valor === clave;
        return (
          <button
            key={clave}
            type="button"
            role="radio"
            aria-checked={activo}
            className={activo ? "activo" : ""}
            style={
              activo
                ? {
                    color: PALETA[e.paleta],
                    background: PALETA[e.paleta + "Suave"],
                    borderColor: PALETA[e.paleta],
                  }
                : undefined
            }
            onClick={() => onChange(clave)}
          >
            {ICONOS_CHICOS[clave]}
            <span>{e.texto}</span>
          </button>
        );
      })}
    </div>
  );
}

// Vista del alumno: su historial y un resumen
function MisAsistencias() {
  const { usuario } = useAuth();
  const asistencias = useDatos(`/asistencias?alumnoId=${usuario.alumnoId}`);
  const grupos = useDatos("/grupos?todas=true");
  const materias = useDatos("/materias?todas=true");
  const grupoPorId = porId(grupos.datos);
  const materiaPorId = porId(materias.datos);

  const contar = (estado) =>
    asistencias.datos.filter((a) => a.estado === estado).length;

  const columnas = [
    {
      title: "Fecha",
      dataIndex: "fecha",
      width: 130,
      render: (f) => dayjs(f).format("DD/MM/YYYY"),
      sorter: (a, b) => a.fecha.localeCompare(b.fecha),
      defaultSortOrder: "descend",
    },
    {
      title: "Materia",
      render: (_, a) => (
        <ConMateria
          nombre={materiaPorId[grupoPorId[a.grupoId]?.materiaId]?.nombre}
          icono={materiaPorId[grupoPorId[a.grupoId]?.materiaId]?.icono}
        />
      ),
    },
    {
      title: "Grupo",
      width: 110,
      render: (_, a) => grupoPorId[a.grupoId]?.clave ?? "—",
    },
    {
      title: "Estado",
      dataIndex: "estado",
      width: 120,
      render: (e) => (
        <Tag variant="filled" color={ESTADOS_ASISTENCIA[e]?.color}>
          {ESTADOS_ASISTENCIA[e]?.texto ?? e}
        </Tag>
      ),
    },
    { title: "Observación", dataIndex: "observacion", render: (o) => o || "—" },
  ];

  return (
    <>
      <Encabezado
        titulo="Mis asistencias"
        descripcion="Tu registro de asistencia en clase"
      />
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        {Object.entries(ESTADOS_ASISTENCIA).map(([clave, e]) => (
          <Col xs={12} xl={6} key={clave}>
            <TarjetaKpi
              titulo={e.texto}
              valor={contar(clave)}
              icono={ICONOS[clave]}
              color={PALETA[e.paleta]}
              fondo={PALETA[e.paleta + "Suave"]}
              cargando={asistencias.cargando}
            />
          </Col>
        ))}
      </Row>
      <Card>
        <Table
          showSorterTooltip={false}
          rowKey="id"
          columns={columnas}
          dataSource={asistencias.datos}
          loading={asistencias.cargando}
          pagination={{ pageSize: 15 }}
          locale={{
            emptyText: (
              <Empty description="Todavía no hay asistencias registradas" />
            ),
          }}
          scroll={{ x: "max-content" }}
        />
      </Card>
    </>
  );
}

// Vista de admin y profesor: pase de lista por grupo y fecha
function PaseDeLista() {
  const { usuario } = useAuth();
  const message = useAvisos();
  const [grupoId, setGrupoId] = useState(null);
  const [fecha, setFecha] = useState(dayjs());
  const [cambios, setCambios] = useState({}); // { alumnoId: { estado, observacion } }
  const [guardando, setGuardando] = useState(false);

  const grupos = useDatos("/grupos");
  const materias = useDatos("/materias?todas=true");
  const alumnos = useDatos("/alumnos?todas=true");
  const inscripciones = useDatos(
    grupoId ? `/inscripciones?grupoId=${grupoId}` : null,
  );
  const asistencias = useDatos(
    grupoId
      ? `/asistencias?grupoId=${grupoId}&fecha=${fecha.format("YYYY-MM-DD")}`
      : null,
  );
  const materiaPorId = porId(materias.datos);
  const alumnoPorId = porId(alumnos.datos);

  const misGrupos =
    usuario.rol === PROFESOR
      ? grupos.datos.filter((g) => g.docenteId === usuario.docenteId)
      : grupos.datos;
  const opcionesGrupos = misGrupos.map((g) => ({
    value: g.id,
    label: `${g.clave} · ${materiaPorId[g.materiaId]?.nombre ?? ""}`,
    materia: materiaPorId[g.materiaId]?.nombre,
    icono: materiaPorId[g.materiaId]?.icono,
  }));

  // Una fila por alumno inscrito, con lo ya registrado ese día
  const registradas = Object.fromEntries(
    asistencias.datos.map((a) => [a.alumnoId, a]),
  );
  const filas = inscripciones.datos
    .filter((i) => i.estado === "INSCRITO")
    .map((i) => {
      const registro = registradas[i.alumnoId];
      const cambio = cambios[i.alumnoId] ?? {};
      return {
        alumnoId: i.alumnoId,
        registro,
        estado: cambio.estado ?? registro?.estado ?? null,
        observacion: cambio.observacion ?? registro?.observacion ?? "",
      };
    });

  // Al cambiar de grupo o de fecha se descartan los cambios sin guardar
  const elegirGrupo = (id) => {
    setGrupoId(id);
    setCambios({});
  };
  const elegirFecha = (f) => {
    setFecha(f);
    setCambios({});
  };

  const cambiar = (alumnoId, campo, valor) =>
    setCambios((c) => ({
      ...c,
      [alumnoId]: { ...c[alumnoId], [campo]: valor },
    }));

  // Marca como presentes a los que todavía no tienen estado
  const todosPresentes = () =>
    setCambios((c) => {
      const nuevo = { ...c };
      filas
        .filter((f) => !f.estado)
        .forEach(
          (f) =>
            (nuevo[f.alumnoId] = { ...nuevo[f.alumnoId], estado: "PRESENTE" }),
        );
      return nuevo;
    });

  const guardar = async () => {
    const pendientes = filas.filter((f) => cambios[f.alumnoId] && f.estado);
    if (!pendientes.length) {
      message.info("Sin cambios", "No marcaste ninguna asistencia nueva.");
      return;
    }
    setGuardando(true);
    try {
      for (const f of pendientes) {
        const cuerpo = {
          alumnoId: f.alumnoId,
          grupoId,
          fecha: fecha.format("YYYY-MM-DD"),
          estado: f.estado,
          observacion: f.observacion || null,
        };
        if (f.registro) await api.put(`/asistencias/${f.registro.id}`, cuerpo);
        else await api.post("/asistencias", cuerpo);
      }
      message.success(
        "Pase de lista guardado",
        "Las asistencias del día quedaron registradas.",
      );
      setCambios({});
      asistencias.recargar();
    } catch (e) {
      mostrarError(e, message);
      asistencias.recargar();
    } finally {
      setGuardando(false);
    }
  };

  const columnas = [
    {
      title: "Alumno",
      render: (_, f) => (
        <Persona
          nombre={nombreCompleto(alumnoPorId[f.alumnoId])}
          detalle={alumnoPorId[f.alumnoId]?.matricula}
        />
      ),
    },
    {
      title: "Asistencia",
      width: 460,
      render: (_, f) => (
        <SelectorAsistencia
          valor={f.estado}
          onChange={(v) => cambiar(f.alumnoId, "estado", v)}
        />
      ),
    },
    {
      title: "Observación",
      render: (_, f) => (
        <Input
          maxLength={255}
          placeholder="Opcional"
          value={f.observacion}
          onChange={(e) => cambiar(f.alumnoId, "observacion", e.target.value)}
        />
      ),
    },
  ];

  const hayCambios = Object.keys(cambios).length > 0;

  return (
    <>
      <Encabezado
        titulo="Asistencias"
        descripcion="Pase de lista por grupo y fecha"
      >
        <Button disabled={!grupoId} onClick={todosPresentes}>
          Marcar presentes
        </Button>
        <Button
          type="primary"
          icon={<Save size={16} />}
          disabled={!hayCambios}
          loading={guardando}
          onClick={guardar}
        >
          Guardar pase de lista
        </Button>
      </Encabezado>

      <Card styles={{ body: { padding: 0 } }}>
        <Row
          gutter={16}
          style={{
            padding: "16px 20px",
            borderBottom: `1px solid ${PALETA.borde}`,
            margin: 0,
          }}
        >
          <Col xs={24} md={14}>
            <Select
              showSearch
              optionFilterProp="label"
              placeholder="Selecciona un grupo"
              style={{ width: "100%" }}
              options={opcionesGrupos}
              optionRender={opcionConMateria}
              value={grupoId}
              onChange={elegirGrupo}
              loading={grupos.cargando}
            />
          </Col>
          <Col xs={24} md={10}>
            <DatePicker
              style={{ width: "100%" }}
              format="dddd DD/MM/YYYY"
              value={fecha}
              allowClear={false}
              disabledDate={(d) => d.isAfter(dayjs(), "day")}
              onChange={elegirFecha}
            />
          </Col>
        </Row>

        {grupoId ? (
          <Table
            showSorterTooltip={false}
            rowKey="alumnoId"
            columns={columnas}
            dataSource={filas}
            loading={inscripciones.cargando || asistencias.cargando}
            pagination={false}
            locale={{
              emptyText: (
                <Empty description="No hay alumnos inscritos en este grupo" />
              ),
            }}
            scroll={{ x: "max-content" }}
          />
        ) : (
          <Empty
            style={{ padding: 48 }}
            description="Elige un grupo y la fecha para pasar lista"
          />
        )}
      </Card>
    </>
  );
}

// El alumno ve sus asistencias; admin y profesor pasan lista
export default function Asistencias() {
  const { usuario } = useAuth();
  return usuario.rol === ALUMNO ? <MisAsistencias /> : <PaseDeLista />;
}
