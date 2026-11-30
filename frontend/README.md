# Frontend · Sistema Escolar

Interfaz web del sistema escolar hecha con React 19, Vite y Ant Design.

## Requisitos
- Node.js 20 o superior
- Backend corriendo en `http://localhost:8080`

## Instalación y uso
```bash
cd frontend
npm install
npm run dev
```
Se abre en `http://localhost:5173`.

## Variables de entorno
Opcional. Si el backend está en otra dirección, crea `.env` con base en `.env.example`:
```
VITE_API_URL=http://localhost:8080/api
```

## Scripts
| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Genera la versión final en `dist/` |
| `npm run preview` | Sirve la versión de `dist/` |
| `npm run lint` | Revisa el código con Oxlint |

## Estructura
```
src/
  api/          cliente de la API (axios, token, errores)
  components/   piezas reutilizables (tabla, paneles, filtros, logo)
  context/      sesión y tema claro/oscuro
  hooks/        carga de datos y avisos
  pages/        una pantalla por sección
  utils/        constantes e íconos de carreras y materias
```