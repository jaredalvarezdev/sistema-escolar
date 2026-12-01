import { useState } from "react";
import { Avatar, Badge, Divider, Dropdown, Flex, Grid, Layout as AntLayout, Menu, Tag, Tooltip, Typography } from "antd";
import {
  BookMarked,
  CalendarCheck2,
  CalendarDays,
  ChartNoAxesCombined,
  ChevronDown,
  ClipboardCheck,
  ClipboardPen,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Presentation,
  ShieldUser,
  Sun,
  UserRound,
  UsersRound,
} from "lucide-react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import { useAuth } from "../context/AuthContext";
import { useTema } from "../context/TemaContext";
import { ALUMNO, COLOR_ROL, NOMBRE_ROL, PERMISOS, PROFESOR, capitalizar } from "../utils/constantes";
import { PALETA } from "../theme";
import { iniciales } from "./Comunes";
import Logo, { LogoMarca } from "./Logo";

const { Sider, Header, Content, Footer } = AntLayout;
const icono = (Icono) => <Icono size={18} strokeWidth={1.8} />;

// Menú por secciones; cada rol solo ve las opciones que tiene permitidas
const secciones = (rol) => {
  const esAlumno = rol === ALUMNO;
  const esProfesor = rol === PROFESOR;
  const grupos = [
    { label: "General", opciones: [{ key: "/", icon: icono(LayoutDashboard), label: "Inicio" }] },
    {
      label: "Académico",
      opciones: [
        { key: "/alumnos", icon: icono(GraduationCap), label: "Alumnos" },
        { key: "/docentes", icon: icono(Presentation), label: "Docentes" },
        { key: "/materias", icon: icono(BookMarked), label: "Materias" },
        { key: "/grupos", icon: icono(UsersRound), label: esProfesor ? "Mis grupos" : "Grupos" },
        { key: "/inscripciones", icon: icono(ClipboardPen), label: "Inscripciones" },
      ],
    },
    {
      label: "Evaluación",
      opciones: [
        { key: "/calificaciones", icon: icono(ClipboardCheck), label: esAlumno ? "Mis calificaciones" : "Calificaciones" },
        { key: "/asistencias", icon: icono(CalendarCheck2), label: esAlumno ? "Mis asistencias" : "Asistencias" },
        { key: "/reportes", icon: icono(ChartNoAxesCombined), label: esAlumno ? "Mi promedio" : "Reportes" },
      ],
    },
    { label: "Administración", opciones: [{ key: "/usuarios", icon: icono(ShieldUser), label: "Usuarios" }] },
  ];

  return grupos
    .map((g) => ({ type: "group", label: g.label, children: g.opciones.filter((o) => PERMISOS[o.key].includes(rol)) }))
    .filter((g) => g.children.length > 0);
};

// Marco de las pantallas con sesión: menú lateral, barra superior y contenido
export default function Layout() {
  const { usuario, logout } = useAuth();
  const { oscuro, alternar } = useTema();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const pantalla = Grid.useBreakpoint();
  const [colapsado, setColapsado] = useState(false);

  // Marca en el menú la sección actual (/alumnos/... → /alumnos)
  const seleccionada = "/" + pathname.split("/")[1];
  const nombre = usuario.nombre ?? "";
  const menu = secciones(usuario.rol);
  const grupoDeLaRuta = menu.find((g) => g.children.some((o) => o.key === seleccionada));
  const grupoActual = grupoDeLaRuta?.label;
  const tituloActual = grupoDeLaRuta?.children.find((o) => o.key === seleccionada)?.label ?? (seleccionada === "/mi-cuenta" ? "Mi cuenta" : "Inicio");

  const menuUsuario = {
    items: [
      {
        key: "perfil",
        disabled: true,
        style: { cursor: "default" },
        label: (
          <Flex vertical style={{ padding: "4px 0", minWidth: 220 }}>
            <Typography.Text strong>{nombre}</Typography.Text>
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              {usuario.email ?? NOMBRE_ROL[usuario.rol]}
            </Typography.Text>
          </Flex>
        ),
      },
      { type: "divider" },
      { key: "cuenta", icon: <UserRound size={16} />, label: "Mi cuenta" },
      { type: "divider" },
      { key: "salir", icon: <LogOut size={16} />, label: "Cerrar sesión", danger: true },
    ],
    onClick: ({ key }) => {
      if (key === "cuenta") navigate("/mi-cuenta");
      if (key === "salir") {
        logout();
        navigate("/login");
      }
    },
  };

  return (
    <AntLayout style={{ minHeight: "100vh" }}>
      <Sider
        theme="dark"
        collapsed={colapsado}
        onBreakpoint={(chica) => setColapsado(chica)}
        breakpoint="lg"
        width={256}
        collapsedWidth={76}
        trigger={null}
        style={{ position: "sticky", top: 0, height: "100vh", overflow: "auto" }}
      >
        <Flex vertical style={{ height: "100%" }}>
          {/* Logo */}
          <Flex align="center" justify={colapsado ? "center" : "flex-start"} style={{ height: 76, padding: colapsado ? 0 : "0 22px", flexShrink: 0 }}>
            <Logo size={38} claro soloMarca={colapsado} />
          </Flex>

          <Menu
            theme="dark"
            mode="inline"
            selectedKeys={[seleccionada]}
            items={menu}
            onClick={({ key }) => navigate(key)}
            style={{ borderInlineEnd: "none", flex: 1 }}
          />

          {/* Tarjeta del rol al pie del menú */}
          {!colapsado && (
            <div style={{ margin: 16, padding: 14, borderRadius: 12, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.07)" }}>
              <Typography.Text style={{ color: "rgba(255,255,255,0.45)", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Sesión como
              </Typography.Text>
              <div style={{ color: "#fff", fontWeight: 600, marginTop: 2 }}>{NOMBRE_ROL[usuario.rol]}</div>
              <Typography.Text style={{ color: "rgba(255,255,255,0.45)", fontSize: 12 }}>La sesión dura 8 horas</Typography.Text>
            </div>
          )}
        </Flex>
      </Sider>

      <AntLayout>
        <Header
          style={{
            borderBottom: `1px solid ${PALETA.borde}`,
            padding: pantalla.md ? "0 32px" : "0 16px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 16,
            position: "sticky",
            top: 0,
            zIndex: 10,
            lineHeight: "normal",
          }}
        >
          <Flex align="center" gap={16} style={{ minWidth: 0 }}>
            <Tooltip title={colapsado ? "Mostrar menú" : "Ocultar menú"}>
              <button type="button" className="boton-barra" onClick={() => setColapsado(!colapsado)} aria-label="Menú">
                {colapsado ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
              </button>
            </Tooltip>
            <Flex vertical style={{ minWidth: 0, lineHeight: 1.3 }}>
              <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                {grupoActual ?? "Panel"}
              </Typography.Text>
              <Typography.Text strong style={{ fontSize: 16 }} ellipsis>
                {tituloActual}
              </Typography.Text>
            </Flex>
          </Flex>

          <Flex align="center" gap={12}>
            {pantalla.lg && (
              <Flex align="center" gap={8} className="pastilla-fecha">
                <CalendarDays size={15} />
                {capitalizar(dayjs().format("dddd D [de] MMMM"))}
              </Flex>
            )}
            <Tooltip title={oscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}>
              <button type="button" className="boton-barra" onClick={alternar} aria-label="Cambiar tema">
                {oscuro ? <Sun size={18} /> : <Moon size={18} />}
              </button>
            </Tooltip>

            <Divider orientation="vertical" style={{ height: 28, margin: "0 4px" }} />

            <Dropdown menu={menuUsuario} placement="bottomRight" trigger={["click"]}>
              <Flex align="center" gap={10} className="usuario-barra">
                <Badge dot status="success" offset={[-4, 32]}>
                  <Avatar size={38} shape="square" style={{ background: PALETA.primario, fontWeight: 700, borderRadius: 10 }}>
                    {iniciales(nombre)}
                  </Avatar>
                </Badge>
                {pantalla.md && (
                  <Flex vertical align="flex-start" gap={2} style={{ lineHeight: 1.2 }}>
                    <Typography.Text strong>{nombre}</Typography.Text>
                    <Tag variant="filled" color={COLOR_ROL[usuario.rol]} style={{ margin: 0, fontSize: 11, lineHeight: "16px", paddingInline: 6 }}>
                      {NOMBRE_ROL[usuario.rol]}
                    </Tag>
                  </Flex>
                )}
                <ChevronDown size={15} style={{ color: PALETA.textoSuave }} />
              </Flex>
            </Dropdown>
          </Flex>
        </Header>

        <Content style={{ padding: pantalla.md ? "28px 32px" : "20px 16px" }}>
          <div style={{ maxWidth: 1400, margin: "0 auto" }}>
            <Outlet />
          </div>
        </Content>

        <Footer style={{ color: PALETA.textoSuave, padding: "8px 0 20px", fontSize: 13 }}>
          <Flex align="center" justify="center" gap={8}>
            <LogoMarca size={18} />
            Sistema Escolar © {dayjs().year()}
          </Flex>
        </Footer>
      </AntLayout>
    </AntLayout>
  );
}
