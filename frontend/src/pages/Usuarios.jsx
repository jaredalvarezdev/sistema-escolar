import { useState } from "react";
import { Alert, Button, Card, Col, Flex, Form, Input, Popconfirm, Row, Select, Table, Tag, Tooltip } from "antd";
import { Ban, CalendarDays, CircleDot, Pencil, GraduationCap, Hash, KeyRound, Mail, Plus, Presentation, RotateCcw, ShieldCheck, ShieldUser, UserPlus, UserRound, Users } from "lucide-react";
import dayjs from "dayjs";
import useAvisos from "../hooks/useAvisos";
import api, { mostrarError } from "../api/cliente";
import useDatos from "../hooks/useDatos";
import { useAuth } from "../context/AuthContext";
import { ADMIN, ALUMNO, COLOR_ROL, NOMBRE_ROL, PROFESOR, coincide, nombreCompleto, porId } from "../utils/constantes";
import { Encabezado, EstadoTag, Persona, TarjetaKpi, colorDe, iniciales } from "../components/Comunes";
import { AvatarDetalle, AvisoFalta, ListaDatos, PanelDetalle, ResumenEdicion, Seccion, SeccionForm, VentanaForm } from "../components/Detalle";
import { PALETA } from "../theme";
import { IconoCarrera } from "../utils/carreras";
import { BarraFiltros, TablaEsqueleto, TablaVacia } from "../components/Filtros";

const reglasPassword = [
  { required: true, message: "Escribe la contraseña" },
  { min: 8, max: 50, message: "Debe tener entre 8 y 50 caracteres" },
];

// Tres tarjetas para elegir el rol de la nueva cuenta
const ROLES = [
  { valor: ADMIN, icono: ShieldUser, descripcion: "Administra todo el sistema" },
  { valor: PROFESOR, icono: Presentation, descripcion: "Califica y pasa lista" },
  { valor: ALUMNO, icono: GraduationCap, descripcion: "Consulta su avance" },
];

function SelectorRol({ value, onChange }) {
  return (
    <Row gutter={10}>
      {ROLES.map(({ valor, icono: Icono, descripcion }) => {
        const activo = value === valor;
        return (
          <Col xs={24} sm={8} key={valor} style={{ display: "flex" }}>
            <button
              type="button"
              onClick={() => onChange(valor)}
              className={`opcion-rol${activo ? " activa" : ""}`}
            >
              <Icono size={20} />
              <span style={{ fontWeight: 600 }}>{NOMBRE_ROL[valor]}</span>
              <span style={{ fontSize: 12, color: PALETA.textoSuave }}>{descripcion}</span>
            </button>
          </Col>
        );
      })}
    </Row>
  );
}

// Administración de cuentas: crear con rol, cambiar email y contraseña, desactivar y activar
export default function Usuarios() {
  const { usuario: actual } = useAuth();
  const message = useAvisos();
  const [form] = Form.useForm();
  const [texto, setTexto] = useState("");
  const [valores, setValores] = useState({}); // filtros: { rol, estado }
  const [modal, setModal] = useState(null); // { tipo: "nuevo" | "editar", registro }
  const [guardando, setGuardando] = useState(false);
  const [viendo, setViendo] = useState(null); // cuenta abierta en el panel de detalle

  const usuarios = useDatos("/usuarios");
  const alumnos = useDatos("/alumnos?todas=true");
  const docentes = useDatos("/docentes?todas=true");
  const alumnoPorId = porId(alumnos.datos);
  const docentePorId = porId(docentes.datos);
  const rolNuevo = Form.useWatch("rol", form);
  const docenteElegido = docentePorId[Form.useWatch("docenteId", form)];
  const alumnoElegido = alumnoPorId[Form.useWatch("alumnoId", form)];

  // Aviso corto del modal "Nueva cuenta" según el rol y la persona elegida
  const avisoNuevo = () => {
    if (!rolNuevo) return null;
    if (rolNuevo === ADMIN) return null;

    const esDocente = rolNuevo === PROFESOR;
    const disponibles = esDocente ? docentesSinCuenta : alumnosSinCuenta;
    const cargandoLista = esDocente ? docentes.cargando : alumnos.cargando;
    if (!cargandoLista && !disponibles.length) {
      return esDocente ? (
        <AvisoFalta texto="No hay docentes sin cuenta. Regístralo primero en Docentes." boton="Ir a Docentes" ruta="/docentes" />
      ) : (
        <AvisoFalta texto="No hay alumnos sin cuenta. Regístralo primero en Alumnos." boton="Ir a Alumnos" ruta="/alumnos" />
      );
    }

    const persona = esDocente ? docenteElegido : alumnoElegido;
    if (!persona) return <Alert showIcon type="info" title={esDocente ? "Elige al docente." : "Elige al alumno."} style={{ marginBottom: 16 }} />;
    return <Alert showIcon type="success" title={`Iniciará sesión con: ${persona.email}`} style={{ marginBottom: 16 }} />;
  };

  // Nombre de la persona ligada a la cuenta
  const nombreDe = (u) => {
    if (u.alumnoId) return nombreCompleto(alumnoPorId[u.alumnoId]);
    if (u.docenteId) return nombreCompleto(docentePorId[u.docenteId]);
    return "Administrador";
  };

  const filas = usuarios.datos.filter(
    (u) => (valores.rol == null || u.rol === valores.rol) && (valores.estado == null || u.activo === valores.estado) && coincide(texto, u.email, nombreDe(u))
  );
  const filtrando = !!texto || valores.rol != null || valores.estado != null;

  // Solo se ofrecen alumnos y docentes activos que todavía no tienen cuenta
  const conCuenta = new Set(usuarios.datos.flatMap((u) => [u.alumnoId, u.docenteId]).filter(Boolean));
  const alumnosSinCuenta = alumnos.datos
    .filter((a) => a.activo && !conCuenta.has(a.id))
    .map((a) => ({ value: a.id, label: `${a.matricula} · ${nombreCompleto(a)}` }));
  const docentesSinCuenta = docentes.datos
    .filter((d) => d.activo && !conCuenta.has(d.id))
    .map((d) => ({ value: d.id, label: `${d.numeroEmpleado} · ${nombreCompleto(d)}` }));

  const abrir = (tipo, registro = null) => setModal({ tipo, registro });

  const guardar = async (valores) => {
    setGuardando(true);
    try {
      const { tipo, registro } = modal;
      if (tipo === "nuevo") {
        await api.post("/usuarios", valores);
        message.success("Cuenta creada", "Ya puede iniciar sesión con su correo y la contraseña inicial.");
      } else {
        // Una sola ventana: se guarda solo lo que cambió (correo, contraseña o los dos)
        const cambioCorreo = valores.email.trim().toLowerCase() !== registro.email;
        const cambioPassword = !!valores.password;
        if (!cambioCorreo && !cambioPassword) {
          message.info("Sin cambios", "No modificaste el correo ni la contraseña.");
          setGuardando(false);
          return;
        }
        if (cambioCorreo) await api.put(`/usuarios/${registro.id}`, { email: valores.email });
        if (cambioPassword) await api.patch(`/usuarios/${registro.id}/password`, { password: valores.password });
        message.success(
          cambioCorreo && cambioPassword ? "Correo y contraseña actualizados" : cambioCorreo ? "Correo actualizado" : "Contraseña restablecida",
          cambioPassword ? "Comparte la nueva contraseña con la persona." : "Lo usará para iniciar sesión."
        );
      }
      setModal(null);
      usuarios.recargar();
      alumnos.recargar();
      docentes.recargar();
    } catch (e) {
      mostrarError(e, message, form);
    } finally {
      setGuardando(false);
    }
  };

  const cambiarEstado = async (u) => {
    try {
      await api.patch(`/usuarios/${u.id}/${u.activo ? "desactivar" : "activar"}`);
      message.success(u.activo ? "Cuenta desactivada" : "Cuenta activada", u.activo ? "Ya no podrá iniciar sesión." : "Ya puede iniciar sesión otra vez.");
      setViendo(null);
      usuarios.recargar();
    } catch (e) {
      mostrarError(e, message);
    }
  };

  const columnas = [
    { title: "Usuario", render: (_, u) => <Persona nombre={nombreDe(u)} detalle={u.email} /> },
    { title: "Rol", dataIndex: "rol", width: 140, render: (r) => <Tag variant="filled" color={COLOR_ROL[r]}>{NOMBRE_ROL[r]}</Tag> },
    { title: "Registro", dataIndex: "fechaRegistro", width: 120, render: (f) => (f ? dayjs(f).format("DD/MM/YYYY") : "—") },
    { title: "Estado", dataIndex: "activo", width: 100, render: (a) => <EstadoTag activo={a} /> },
    {
      title: "Acciones",
      width: 110,
      align: "center",
      render: (_, u) => (
        <Flex gap={4} justify="center" onClick={(e) => e.stopPropagation()}>
          <Tooltip title="Editar cuenta">
            <Button type="text" icon={<Pencil size={16} />} onClick={() => abrir("editar", u)} />
          </Tooltip>
          {u.id !== actual.id && (
            <Popconfirm
              title={u.activo ? "¿Desactivar esta cuenta?" : "¿Activar esta cuenta?"}
              description={u.activo ? "No podrá iniciar sesión hasta que la actives." : undefined}
              okText={u.activo ? "Desactivar" : "Activar"}
              cancelText="Cancelar"
              okButtonProps={{ danger: u.activo }}
              onConfirm={() => cambiarEstado(u)}
            >
              <Tooltip title={u.activo ? "Desactivar" : "Activar"}>
                <Button type="text" danger={u.activo} icon={u.activo ? <Ban size={16} /> : <RotateCcw size={16} />} />
              </Tooltip>
            </Popconfirm>
          )}
        </Flex>
      ),
    },
  ];

  const titulos = {
    nuevo: { icono: <UserPlus />, titulo: "Nueva cuenta", subtitulo: "Acceso para un admin, docente o alumno" },
    editar: { icono: <Pencil />, titulo: "Editar cuenta", subtitulo: "Cambia el correo, la contraseña o ambos" },
  };

  // Datos de la ficha ligada a la cuenta (alumno o docente)
  const fichaDe = (u) => {
    if (u.alumnoId) {
      const a = alumnoPorId[u.alumnoId];
      return a && [
        { icono: <Hash />, etiqueta: "Matrícula", valor: a.matricula },
        { icono: <IconoCarrera carrera={a.carrera} />, etiqueta: "Carrera", valor: `${a.carrera} · ${a.semestre}° semestre` },
      ];
    }
    if (u.docenteId) {
      const d = docentePorId[u.docenteId];
      return d && [
        { icono: <Hash />, etiqueta: "Número de empleado", valor: d.numeroEmpleado },
        { icono: <Presentation />, etiqueta: "Especialidad", valor: d.especialidad },
      ];
    }
    return null;
  };

  return (
    <>
      <Encabezado titulo="Usuarios" descripcion="Cuentas de acceso al sistema">
        <Button type="primary" icon={<Plus size={16} />} onClick={() => abrir("nuevo")}>
          Nueva cuenta
        </Button>
      </Encabezado>

      <Row gutter={[20, 20]} style={{ marginBottom: 20 }}>
        <Col xs={24} sm={12} xl={6}>
          <TarjetaKpi titulo="Cuentas" valor={usuarios.datos.length} detalle={`${usuarios.datos.filter((u) => u.activo).length} activas`} icono={<Users size={16} />} cargando={usuarios.cargando} />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <TarjetaKpi titulo="Administradores" valor={usuarios.datos.filter((u) => u.rol === ADMIN).length} detalle="Acceso total" icono={<ShieldCheck size={16} />}
            color={PALETA.dorado} fondo={PALETA.doradoSuave} cargando={usuarios.cargando} />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <TarjetaKpi titulo="Profesores" valor={usuarios.datos.filter((u) => u.rol === PROFESOR).length} detalle="Cuentas de docentes" icono={<Presentation size={16} />}
            color={PALETA.cian} fondo={PALETA.cianSuave} cargando={usuarios.cargando} />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <TarjetaKpi titulo="Alumnos" valor={usuarios.datos.filter((u) => u.rol === ALUMNO).length} detalle="Cuentas de alumnos" icono={<GraduationCap size={16} />}
            color={PALETA.exito} fondo={PALETA.exitoSuave} cargando={usuarios.cargando} />
        </Col>
      </Row>

      <Card styles={{ body: { padding: 0 } }}>
        <BarraFiltros
          texto={texto}
          onTexto={setTexto}
          placeholder="Buscar por nombre o correo"
          filtros={[
            { clave: "rol", placeholder: "Rol", icono: <ShieldUser />, ancho: 170, opciones: [ADMIN, PROFESOR, ALUMNO].map((r) => ({ value: r, label: NOMBRE_ROL[r] })) },
            { clave: "estado", placeholder: "Estado", icono: <CircleDot />, ancho: 150, opciones: [{ value: true, label: "Activas" }, { value: false, label: "Desactivadas" }] },
          ]}
          valores={valores}
          onValores={setValores}
          total={filas.length}
        />
        {usuarios.cargando && !usuarios.datos.length ? (
          <TablaEsqueleto />
        ) : (
        <Table
          showSorterTooltip={false}
          rowKey="id"
          columns={columnas}
          dataSource={filas}
          loading={usuarios.cargando}
          locale={{ emptyText: <TablaVacia filtrando={filtrando} onLimpiar={() => { setTexto(""); setValores({}); }} texto="Todavía no hay cuentas" /> }}
          onRow={(u) => ({ onClick: () => setViendo(u), style: { cursor: "pointer" } })}
          pagination={{ pageSize: 10, showSizeChanger: false, hideOnSinglePage: true, showTotal: (total, [desde, hasta]) => `${desde}–${hasta} de ${total}`, style: { padding: "0 20px" } }}
          scroll={{ x: "max-content" }}
        />
        )}
      </Card>

      {/* Panel de detalle de la cuenta */}
      {viendo && (
        <PanelDetalle
          abierto
          onCerrar={() => setViendo(null)}
          avatar={
            viendo.rol === ADMIN ? (
              <AvatarDetalle icono={<ShieldUser />} color={PALETA.dorado} />
            ) : (
              <AvatarDetalle texto={iniciales(nombreDe(viendo))} color={colorDe(nombreDe(viendo))} />
            )
          }
          titulo={nombreDe(viendo)}
          subtitulo={viendo.email}
          etiquetas={
            <>
              <EstadoTag activo={viendo.activo} />
              <Tag variant="filled" color={COLOR_ROL[viendo.rol]}>
                {NOMBRE_ROL[viendo.rol]}
              </Tag>
            </>
          }
          acciones={
            <>
              <Button type="primary" icon={<Pencil size={16} />} onClick={() => { setViendo(null); abrir("editar", viendo); }}>
                Editar cuenta
              </Button>
            </>
          }
        >
          <Seccion titulo="Cuenta">
            <ListaDatos
              datos={[
                { icono: <Mail />, etiqueta: "Correo de acceso", valor: viendo.email },
                { icono: <ShieldUser />, etiqueta: "Rol", valor: NOMBRE_ROL[viendo.rol] },
                { icono: <CalendarDays />, etiqueta: "Fecha de registro", valor: viendo.fechaRegistro ? dayjs(viendo.fechaRegistro).format("D [de] MMMM [de] YYYY") : null },
              ]}
            />
          </Seccion>
          {fichaDe(viendo) && (
            <Seccion titulo={viendo.alumnoId ? "Ficha de alumno" : "Ficha de docente"}>
              <ListaDatos datos={fichaDe(viendo)} />
            </Seccion>
          )}
        </PanelDetalle>
      )}

      <VentanaForm
        abierto={modal !== null}
        onCerrar={() => setModal(null)}
        onGuardar={() => form.submit()}
        guardando={guardando}
        {...(modal ? titulos[modal.tipo] : {})}
        textoGuardar={modal?.tipo === "nuevo" ? "Crear cuenta" : "Guardar cambios"}
        ancho={modal?.tipo === "nuevo" ? 620 : 520}
        nota={modal?.tipo === "editar" ? "Solo se guarda lo que cambies." : " "}
      >
        {modal?.registro && (
          <ResumenEdicion
            avatar={
              modal.registro.rol === ADMIN ? (
                <AvatarDetalle icono={<ShieldUser />} color={PALETA.dorado} />
              ) : (
                <AvatarDetalle texto={iniciales(nombreDe(modal.registro))} color={colorDe(nombreDe(modal.registro))} />
              )
            }
            titulo={nombreDe(modal.registro)}
            subtitulo={`${NOMBRE_ROL[modal.registro.rol]} · ${modal.registro.email}`}
          />
        )}
        <Form
          form={form}
          layout="vertical"
          onFinish={guardar}
          requiredMark={false}
          initialValues={modal?.tipo === "editar" ? { email: modal.registro.email } : undefined}
          preserve={false}
        >
          {modal?.tipo === "nuevo" && (
            <>
              <SeccionForm icono={<ShieldUser />} titulo="Tipo de cuenta" descripcion="Define qué podrá ver y hacer">
                <Form.Item name="rol" rules={[{ required: true, message: "Elige el rol" }]}>
                  <SelectorRol />
                </Form.Item>
              </SeccionForm>

              {rolNuevo && (
                <SeccionForm icono={<UserRound />} titulo="Datos de acceso" descripcion={rolNuevo === ADMIN ? "Correo y contraseña inicial" : "Persona y contraseña inicial"}>
                  {avisoNuevo()}
                  {rolNuevo === ADMIN && (
                    <Form.Item name="email" label="Correo" rules={[{ required: true, message: "Escribe el correo" }, { type: "email", message: "El correo no es válido" }]}>
                      <Input prefix={<Mail size={15} />} placeholder="admin@escuela.edu.mx" />
                    </Form.Item>
                  )}
                  {rolNuevo === PROFESOR && (
                    <Form.Item name="docenteId" label="Docente" rules={[{ required: true, message: "Elige el docente" }]}>
                      <Select showSearch optionFilterProp="label" options={docentesSinCuenta} placeholder="Busca por número o nombre" notFoundContent="Sin docentes disponibles" />
                    </Form.Item>
                  )}
                  {rolNuevo === ALUMNO && (
                    <Form.Item name="alumnoId" label="Alumno" rules={[{ required: true, message: "Elige el alumno" }]}>
                      <Select showSearch optionFilterProp="label" options={alumnosSinCuenta} placeholder="Busca por matrícula o nombre" notFoundContent="Sin alumnos disponibles" />
                    </Form.Item>
                  )}
                  <Form.Item name="password" label="Contraseña inicial" rules={reglasPassword} extra="Entre 8 y 50 caracteres. La persona podrá cambiarla en Mi cuenta.">
                    <Input.Password prefix={<KeyRound size={15} />} />
                  </Form.Item>
                </SeccionForm>
              )}
            </>
          )}

          {modal?.tipo === "editar" && (
            <>
              <SeccionForm
                icono={<Mail />}
                titulo="Correo de acceso"
                descripcion={modal.registro.rol === ADMIN ? "Es con el que inicia sesión" : `Si lo cambias, también cambia en su ficha de ${modal.registro.rol === ALUMNO ? "alumno" : "docente"}`}
              >
                <Form.Item name="email" label="Correo" rules={[{ required: true, message: "Escribe el correo" }, { type: "email", message: "El correo no es válido" }]}>
                  <Input prefix={<Mail size={15} />} />
                </Form.Item>
              </SeccionForm>

              <SeccionForm icono={<KeyRound />} titulo="Contraseña" descripcion="Déjala vacía para no cambiarla">
                <Form.Item
                  name="password"
                  label="Nueva contraseña"
                  rules={[{ min: 8, max: 50, message: "Debe tener entre 8 y 50 caracteres" }]}
                  extra="Si la cambias, compártela con la persona y pídele que la cambie al entrar."
                >
                  <Input.Password prefix={<KeyRound size={15} />} placeholder="Sin cambios" autoComplete="new-password" />
                </Form.Item>
              </SeccionForm>
            </>
          )}
        </Form>
      </VentanaForm>
    </>
  );
}