import { useState } from "react";
import { Button, Card, Flex, Form, Popconfirm, Segmented, Table, Tooltip } from "antd";
import { Pencil, Plus, RotateCcw, Trash2 } from "lucide-react";
import useAvisos from "../hooks/useAvisos";
import api, { mostrarError } from "../api/cliente";
import useDatos from "../hooks/useDatos";
import { sinVacios } from "../utils/constantes";
import { Encabezado, EstadoTag } from "./Comunes";
import { PanelDetalle, ResumenEdicion, VentanaForm } from "./Detalle";
import { BarraFiltros, TablaEsqueleto, TablaVacia } from "./Filtros";

/**
 * Pantalla de catálogo reutilizable: tabla, buscador, ver bajas,
 * panel de detalle al dar clic en una fila, crear y editar en modal,
 * dar de baja y reactivar. La usan Alumnos, Docentes, Materias y Grupos.
 */
export default function TablaCrud({
  titulo,
  descripcion,
  endpoint,
  nombreSingular,
  icono,
  columnas,
  campos,
  filtrar,
  filtros = [],
  buscarPor,
  detalle,
  aFormulario = (r) => r,
  aPeticion = (v) => v,
  soloLectura = false,
  anchoModal = 640,
  femenino = false,
  valoresNuevo,
}) {
  // Textos con el género correcto: "Nueva materia", "Alumno registrado"
  const o = femenino ? "a" : "o";
  const singular = nombreSingular.toLowerCase();
  const nuevo = `Nuev${o} ${singular}`;
  const message = useAvisos();
  const [form] = Form.useForm();
  const [verBajas, setVerBajas] = useState(false);
  const [texto, setTexto] = useState("");
  const [editando, setEditando] = useState(null); // null = cerrado, {} = nuevo, registro = editar
  const [viendo, setViendo] = useState(null); // registro abierto en el panel de detalle
  const [guardando, setGuardando] = useState(false);

  const [valores, setValores] = useState({}); // filtros elegidos: { carrera: "...", semestre: 3 }

  const { datos, cargando, recargar } = useDatos(`${endpoint}?todas=${verBajas}`);
  // Las opciones de cada filtro pueden calcularse con los datos cargados
  const filtrosListos = filtros.map((f) => ({ ...f, opciones: typeof f.opciones === "function" ? f.opciones(datos) : f.opciones }));
  const filas = datos.filter(
    (r) => filtrar(r, texto) && filtros.every((f) => valores[f.clave] == null || f.aplicar(r, valores[f.clave]))
  );
  const filtrando = !!texto || Object.values(valores).some((v) => v != null);

  // El formulario se crea de nuevo cada vez que se abre el modal
  const abrir = (registro) => setEditando(registro ?? {});

  const guardar = async (valores) => {
    setGuardando(true);
    try {
      const cuerpo = sinVacios(aPeticion(valores));
      if (editando.id) {
        await api.put(`${endpoint}/${editando.id}`, cuerpo);
        message.success(`${nombreSingular} actualizad${o}`, "Los cambios ya se guardaron.");
      } else {
        await api.post(endpoint, cuerpo);
        message.success(`${nombreSingular} registrad${o}`, `Ya aparece en la lista de ${titulo.toLowerCase()}.`);
      }
      setEditando(null);
      recargar();
    } catch (e) {
      mostrarError(e, message, form);
    } finally {
      setGuardando(false);
    }
  };

  const cambiarEstado = async (registro) => {
    try {
      if (registro.activo) {
        await api.delete(`${endpoint}/${registro.id}`);
        message.success(`${nombreSingular} dad${o} de baja`, "Puedes verl" + o + " con \"Incluir bajas\" y reactivarl" + o + ".");
      } else {
        await api.patch(`${endpoint}/${registro.id}/activar`);
        message.success(`${nombreSingular} reactivad${o}`, `Ya está activ${o} otra vez.`);
      }
      setViendo(null);
      recargar();
    } catch (e) {
      mostrarError(e, message);
    }
  };

  // Botón de baja o reactivación con su confirmación
  const botonEstado = (r, conTexto = false) =>
    r.activo ? (
      <Popconfirm
        title={`¿Dar de baja est${o === "a" ? "a" : "e"} ${singular}?`}
        description={`Podrás reactivarl${o} después.`}
        okText="Dar de baja"
        cancelText="Cancelar"
        okButtonProps={{ danger: true }}
        onConfirm={() => cambiarEstado(r)}
      >
        {conTexto ? (
          <Button danger icon={<Trash2 size={16} />}>
            Dar de baja
          </Button>
        ) : (
          <Tooltip title="Dar de baja">
            <Button type="text" danger icon={<Trash2 size={16} />} />
          </Tooltip>
        )}
      </Popconfirm>
    ) : (
      <Popconfirm title={`¿Reactivar est${o === "a" ? "a" : "e"} ${singular}?`} okText="Reactivar" cancelText="Cancelar" onConfirm={() => cambiarEstado(r)}>
        {conTexto ? (
          <Button icon={<RotateCcw size={16} />}>Reactivar</Button>
        ) : (
          <Tooltip title="Reactivar">
            <Button type="text" icon={<RotateCcw size={16} />} />
          </Tooltip>
        )}
      </Popconfirm>
    );

  const columnaEstado = {
    title: "Estado",
    dataIndex: "activo",
    width: 110,
    render: (activo) => <EstadoTag activo={activo} />,
  };

  const columnaAcciones = {
    title: "Acciones",
    width: 110,
    align: "center",
    // stopPropagation para que los botones no abran el panel de detalle
    render: (_, r) => (
      <Flex gap={4} justify="center" onClick={(e) => e.stopPropagation()}>
        {r.activo && (
          <Tooltip title="Editar">
            <Button type="text" icon={<Pencil size={16} />} onClick={() => abrir(r)} />
          </Tooltip>
        )}
        {botonEstado(r)}
      </Flex>
    ),
  };

  const todasLasColumnas = [...columnas, columnaEstado, ...(soloLectura ? [] : [columnaAcciones])];
  const info = viendo && detalle ? detalle(viendo) : null;

  return (
    <>
      <Encabezado titulo={titulo} descripcion={descripcion}>
        {!soloLectura && (
          <Button type="primary" icon={<Plus size={16} />} onClick={() => abrir(null)}>
            {nuevo}
          </Button>
        )}
      </Encabezado>

      <Card styles={{ body: { padding: 0 } }}>
        {/* Barra de búsqueda y filtros */}
        <BarraFiltros
          texto={texto}
          onTexto={setTexto}
          placeholder={buscarPor ?? `Buscar ${titulo.toLowerCase()}...`}
          filtros={filtrosListos}
          valores={valores}
          onValores={setValores}
          total={cargando && !datos.length ? null : filas.length}
          derecha={
            !soloLectura && (
              <Segmented
                size="small"
                value={verBajas ? "todos" : "activos"}
                onChange={(v) => setVerBajas(v === "todos")}
                options={[
                  { value: "activos", label: "Activos" },
                  { value: "todos", label: "Incluir bajas" },
                ]}
              />
            )
          }
        />

        {/* La primera vez se muestran filas fantasma; después, la tabla con su indicador */}
        {cargando && !datos.length ? (
          <TablaEsqueleto />
        ) : (
        <Table
          showSorterTooltip={false}
          rowKey="id"
          columns={todasLasColumnas}
          dataSource={filas}
          loading={cargando}
          locale={{
            emptyText: (
              <TablaVacia
                filtrando={filtrando}
                onLimpiar={() => {
                  setTexto("");
                  setValores({});
                }}
                texto={`Todavía no hay ${titulo.toLowerCase()} registrados`}
              />
            ),
          }}
          onRow={(r) => (detalle ? { onClick: () => setViendo(r), style: { cursor: "pointer" } } : {})}
          pagination={{
            pageSize: 10,
            showSizeChanger: false,
            hideOnSinglePage: true,
            showTotal: (total, [desde, hasta]) => `${desde}–${hasta} de ${total}`,
            style: { padding: "0 20px" },
          }}
          scroll={{ x: "max-content" }}
        />
        )}
      </Card>

      {/* Panel de detalle */}
      {info && (
        <PanelDetalle
          abierto
          onCerrar={() => setViendo(null)}
          avatar={info.avatar}
          titulo={info.titulo}
          subtitulo={info.subtitulo}
          etiquetas={
            <>
              <EstadoTag activo={viendo.activo} />
              {info.etiquetas}
            </>
          }
          acciones={
            soloLectura ? null : (
              <>
                {botonEstado(viendo, true)}
                {viendo.activo && (
                  <Button
                    type="primary"
                    icon={<Pencil size={16} />}
                    onClick={() => {
                      setViendo(null);
                      abrir(viendo);
                    }}
                  >
                    Editar
                  </Button>
                )}
              </>
            )
          }
        >
          {info.contenido}
        </PanelDetalle>
      )}

      {/* Ventana de registrar y editar */}
      <VentanaForm
        abierto={editando !== null}
        onCerrar={() => setEditando(null)}
        onGuardar={() => form.submit()}
        guardando={guardando}
        icono={editando?.id ? <Pencil /> : icono}
        titulo={editando?.id ? `Editar ${singular}` : nuevo}
        subtitulo={editando?.id ? "Modifica los datos y guarda los cambios" : `Llena los datos para registrarl${o}`}
        textoGuardar={editando?.id ? "Guardar cambios" : `Registrar ${singular}`}
        ancho={anchoModal}
      >
        {editando?.id && detalle && <ResumenEdicion {...detalle(editando)} />}
        <Form
          form={form}
          layout="vertical"
          onFinish={guardar}
          requiredMark="optional"
          initialValues={editando?.id ? aFormulario(editando) : valoresNuevo}
          preserve={false}
        >
          {campos(form)}
        </Form>
      </VentanaForm>
    </>
  );
}