# Sistema Escolar

Sistema web para gestionar alumnos, docentes, materias, grupos, inscripciones, asistencias y calificaciones. Tiene una API REST con Spring Boot, una base de datos en MongoDB Atlas, un frontend en React e inicio de sesión con JWT para tres roles: administrador, profesor y alumno.

## Tecnologías

| Parte | Tecnología |
|---|---|
| Backend | Java 25, Spring Boot 4.2, Spring Security, JWT, Bean Validation |
| Base de datos | MongoDB Atlas (base `SistemaEscolarDB`) |
| Frontend | React 19, Vite, Ant Design 6, Axios |
| Datos de prueba | Node.js (`database/seed/seed.js`) |

## Estructura del repositorio

```
backend/    API REST (controllers, services, repositories, models, security)
frontend/   Interfaz web (ver frontend/README.md)
database/   Estructura de la base (estructura.md) y script de datos de prueba (seed/)
```

## Requisitos

- Java 25 y Maven (o IntelliJ IDEA)
- Node.js 20 o superior
- Un clúster de MongoDB Atlas con acceso desde tu IP

## Cómo levantar el proyecto

### 1. Variables de entorno

Ningún archivo `.env` se sube al repositorio.

**`backend/.env`** (copia `backend/.env.example`):

```
MONGODB_URI=cadena de conexión de Atlas
JWT_SECRET=clave de al menos 32 caracteres
PORT=8080
CORS_ORIGIN=http://localhost:5173
```

**`database/seed/.env`**:

```
MONGO_URI=la misma cadena de conexión del backend
SEED_PASSWORD=clave de al menos 8 caracteres
```

### 2. Cargar los datos de prueba

```bash
cd database/seed
npm install
node seed.js --dry-run   # muestra los conteos sin conectarse
node seed.js --reset     # vacía las 8 colecciones y carga los datos
```

Sin `--reset`, el script no modifica una base que ya tenga datos. Siempre genera los mismos registros.

### 3. Backend

```bash
cd backend
./mvnw spring-boot:run
```

También se puede abrir la carpeta `backend` en IntelliJ y ejecutar `BackendApplication`. La API queda en `http://localhost:8080/api`.

### 4. Frontend

```bash
cd frontend
npm install
npm run dev
```

La aplicación se abre en `http://localhost:5173`.

## Cuentas de prueba

La contraseña de cada cuenta es un prefijo según el rol más el valor de `SEED_PASSWORD`:

| Rol | Correo de ejemplo | Contraseña |
|---|---|---|
| Administrador | admin@uniescolar.edu.mx | `Adm` + SEED_PASSWORD |
| Profesor | erika.silva@uniescolar.edu.mx | `Doc` + SEED_PASSWORD |
| Alumno | a2026001@alumnos.uniescolar.edu.mx | `Alu` + SEED_PASSWORD |

Los alumnos **A2026106 a A2026110** no tienen cuenta. Sirven para probar el registro: en la pantalla de inicio se elige *Crear cuenta*, se escribe la matrícula y el correo `a2026106@alumnos.uniescolar.edu.mx` y se elige una contraseña de 8 caracteres o más.

## Datos de prueba

| Colección | Registros |
|---|---:|
| alumnos | 110 |
| docentes | 7 |
| materias | 20 |
| usuarios | 114 |
| grupos | 36 |
| inscripciones | 990 |
| asistencias | 7,480 |
| calificaciones | 1,980 |
| **Total** | **10,737** |

- 4 salones (1A, 1B, 3A y 3B) de 26 a 29 alumnos, cada uno con 9 materias del periodo 2026-3 (septiembre a diciembre).
- Cada docente tiene 5 grupos o más, sin choques de horario.
- Hay asistencias del 2 al 30 de noviembre de 2026 y calificaciones de los parciales 1 y 2. El parcial 3 queda vacío para capturarlo.

## Roles y permisos

| Acción | Admin | Profesor | Alumno |
|---|:-:|:-:|:-:|
| Gestionar alumnos, docentes, materias, grupos y usuarios | ✔ | | |
| Inscribir y dar de baja alumnos | ✔ | | |
| Consultar alumnos e inscripciones | ✔ | ✔ | Solo las suyas |
| Pasar lista y capturar calificaciones | ✔ | Solo en sus grupos | |
| Consultar asistencias, calificaciones y promedios | ✔ | ✔ | Solo los suyos |
| Reporte de reprobados y promedio por grupo | ✔ | ✔ | |

Los permisos se validan en el backend con `@PreAuthorize` y en los services. Si se intenta una acción sin permiso, la API responde **403**, aunque la petición no venga desde la interfaz.

## Endpoints principales

| Recurso | Ruta |
|---|---|
| Autenticación | `POST /api/auth/login`, `POST /api/auth/register` |
| Usuarios | `/api/usuarios` |
| Alumnos | `/api/alumnos` |
| Docentes | `/api/docentes` |
| Materias | `/api/materias` |
| Grupos | `/api/grupos` |
| Inscripciones | `/api/inscripciones` (`PATCH /{id}/baja`) |
| Asistencias | `/api/asistencias?grupoId=&fecha=AAAA-MM-DD` |
| Calificaciones | `/api/calificaciones?alumnoId=&grupoId=` |
| Reportes | `/api/reportes/reprobados`, `/api/reportes/grupos/{id}/promedio`, `/api/reportes/alumnos/{id}/promedio` |

Todas las rutas, salvo `/api/auth/**`, piden el encabezado `Authorization: Bearer <token>`.

## Base de datos

La estructura de las colecciones, las relaciones y los índices están en [`database/estructura.md`](database/estructura.md).

## Equipo

| Integrante | Parte |
|---|---|
| Kevin | Usuarios, autenticación, frontend y coordinación |
| Yael | Alumnos, base de datos y documentación |
| Miguel | Materias |
| Fermín | Docentes y grupos |
| Erik | Inscripciones y asistencias |
| Marcos | Calificaciones y reportes |

## Licencia

MIT. Ver [LICENSE](LICENSE).