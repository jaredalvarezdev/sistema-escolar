# Estructura de la base de datos

| Propiedad | Valor |
|---|---|
| Motor | MongoDB Atlas (clúster `ClusterEscolar`) |
| Base de datos | `SistemaEscolarDB` |
| Colecciones | 8 |
| Script de datos | `database/seed/seed.js` |

## Convenciones

- Las colecciones van en plural y minúsculas. Los campos van en camelCase y sin acentos.
- El identificador es `_id` (ObjectId) en MongoDB y `id` (String) en Java.
- Las referencias entre colecciones se guardan como String y su nombre termina en `Id`.
- Los enums se guardan en mayúsculas.
- Las fechas `LocalDate` se guardan a las **06:00 UTC**, que es la medianoche en Ciudad de México, porque así las convierte Spring Data. Así las búsquedas por fecha encuentran los registros.
- Los horarios se guardan como texto `HH:mm`.
- Las contraseñas se guardan con BCrypt.
- Las bajas son lógicas (`activo = false` o `estado = BAJA`).

## Colecciones

| Colección | Campos | Reglas principales | Responsable |
|---|---|---|---|
| **usuarios** | email, password, rol, alumnoId, docenteId, activo, fechaRegistro | email único; rol ADMIN, PROFESOR o ALUMNO; alumnoId solo si es ALUMNO y docenteId solo si es PROFESOR | Kevin |
| **alumnos** | matricula, nombre, apellidoPaterno, apellidoMaterno, email, telefono, fechaNacimiento, carrera, semestre, activo | matrícula y email únicos; teléfono de 10 dígitos; semestre entre 1 y 12 | Yael |
| **materias** | clave, nombre, descripcion, creditos, semestre, horasSemana, icono, activo | clave única; créditos entre 1 y 10; horas entre 1 y 20 | Miguel |
| **docentes** | numeroEmpleado, nombre, apellidoPaterno, apellidoMaterno, email, telefono, especialidad, activo | número de empleado y email únicos | Fermín |
| **grupos** | clave, materiaId, docenteId, periodo, cupoMaximo, horarios[], activo | clave única; cupo entre 1 y 50; sin choques de horario por docente ni por aula | Fermín |
| **inscripciones** | alumnoId, grupoId, fechaInscripcion, estado | una por alumno y grupo; respeta el cupo; las inscripciones en BAJA no ocupan cupo | Erik |
| **asistencias** | grupoId, alumnoId, fecha, estado, observacion | una por alumno, grupo y fecha; sin fechas futuras; solo de alumnos inscritos; solo el profesor del grupo | Erik |
| **calificaciones** | alumnoId, grupoId, parcial, calificacion, comentario, fechaRegistro | una por alumno, grupo y parcial; parcial entre 1 y 3; nota entre 0 y 10; solo el profesor del grupo | Marcos |

Cada horario dentro de un grupo tiene `dia` (de LUNES a SABADO), `horaInicio`, `horaFin` y `aula`. No hay una colección aparte de horarios.

Valores de los enums:
- **Inscripción:** INSCRITO, BAJA.
- **Asistencia:** PRESENTE, FALTA, RETARDO, JUSTIFICADA.

### Ejemplo de un grupo

```json
{
  "_id": { "$oid": "050000000000000000000001" },
  "clave": "MAT101-1A",
  "materiaId": "030000000000000000000001",
  "docenteId": "040000000000000000000001",
  "periodo": "2026-3",
  "cupoMaximo": 30,
  "horarios": [
    { "dia": "LUNES", "horaInicio": "07:00", "horaFin": "09:00", "aula": "B-101" },
    { "dia": "MIERCOLES", "horaInicio": "07:00", "horaFin": "09:00", "aula": "B-101" }
  ],
  "activo": true
}
```

## Relaciones

```mermaid
flowchart TD
    U[usuarios] -->|alumnoId| A[alumnos]
    U -->|docenteId| D[docentes]
    G[grupos] -->|materiaId| M[materias]
    G -->|docenteId| D
    I[inscripciones] -->|alumnoId| A
    I -->|grupoId| G
    AS[asistencias] -->|alumnoId| A
    AS -->|grupoId| G
    C[calificaciones] -->|alumnoId| A
    C -->|grupoId| G
```

Alumnos y grupos se relacionan de muchos a muchos por medio de `inscripciones`. MongoDB no valida las referencias, así que los services de Spring Boot revisan que existan antes de guardar.

## Índices únicos

| Colección | Campos |
|---|---|
| usuarios | email |
| alumnos | matricula · email |
| docentes | numeroEmpleado · email |
| materias | clave |
| grupos | clave |
| inscripciones | alumnoId + grupoId |
| asistencias | grupoId + alumnoId + fecha |
| calificaciones | alumnoId + grupoId + parcial |

Los crea el script del seed.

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

- **Usuarios:** 2 administradores, 7 profesores y 105 alumnos. Los alumnos A2026106 a A2026110 no tienen cuenta, para probar el registro.
- **Correos:** los alumnos usan su matrícula, como en `a2026001@alumnos.uniescolar.edu.mx`; los docentes usan `nombre.apellido@uniescolar.edu.mx`.
- **Contraseñas:** son el prefijo `Adm`, `Doc` o `Alu` más `SEED_PASSWORD`, que se define en `database/seed/.env`.
- **Grupos:** hay 4 salones (1A, 1B, 3A y 3B) con 9 materias cada uno, en el periodo 2026-3. Cada docente tiene 5 grupos o más.
- **Asistencias:** van del 2 al 30 de noviembre de 2026 y no incluyen el 16, que es feriado. Algunas tienen observaciones.
- **Calificaciones:** están capturados los parciales 1 y 2. Cerca del 10% de las notas son reprobatorias.

Los datos son ficticios.

### Uso del script

```bash
cd database/seed
npm install
node seed.js --dry-run   # muestra los conteos sin conectarse
node seed.js --reset     # vacía las 8 colecciones y carga los datos
```

El orden de inserción es: alumnos, docentes, materias, usuarios, grupos, inscripciones, asistencias y calificaciones.cl