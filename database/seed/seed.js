// Resolver registros DNS
const dns = require("node:dns/promises");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const { MongoClient, ObjectId, Double } = require("mongodb");
const bcrypt = require("bcryptjs");
const path = require("path");

require("dotenv").config({
    path: path.resolve(__dirname, ".env")
});

const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
const password = process.env.SEED_PASSWORD;

const DB_NAME = "SistemaEscolarDB";
const DOMINIO = "uniescolar.edu.mx";
const PERIODO = "2026-3"; // Tercer cuatrimestre: septiembre a diciembre

// Contraseña = prefijo del rol + SEED_PASSWORD (el valor real solo vive en .env)
const PREFIJOS = {
    ADMIN: "Adm",
    PROFESOR: "Doc",
    ALUMNO: "Alu"
};

// ==============================
// DATOS FICTICIOS
// ==============================

// 80 nombres distintos: 50 se usan una vez y 30 se usan dos veces (110 alumnos)
const nombres = [
    "Juan", "Maria", "Carlos", "Ana", "Luis", "Sofia", "Diego", "Valeria", "Miguel", "Laura",
    "Pedro", "Daniela", "Jorge", "Fernanda", "David", "Andrea", "Ricardo", "Camila", "Eduardo", "Paola",
    "Alejandro", "Regina", "Emiliano", "Ximena", "Santiago", "Renata", "Mateo", "Natalia", "Sebastian", "Mariana",
    "Adrian", "Lucia", "Rodrigo", "Monserrat", "Ivan", "Karla", "Oscar", "Itzel", "Hugo", "Brenda",
    "Leonardo", "Jimena", "Angel", "Abril", "Ulises", "Dulce", "Gael", "Alondra", "Raul", "Vanessa",
    "Arturo", "Gabriela", "Ernesto", "Paulina", "Manuel", "Alejandra", "Rafael", "Diana", "Antonio", "Carolina",
    "Francisco", "Elena", "Javier", "Isabel", "Alberto", "Veronica", "Cesar", "Claudia", "Enrique", "Lorena",
    "Mauricio", "Patricia", "Ramon", "Teresa", "Victor", "Yolanda", "Joaquin", "Rocio", "Esteban", "Silvia"
];

// 74 apellidos distintos; de aquí salen el paterno y el materno (nunca el mismo)
const apellidos = [
    "Garcia", "Martinez", "Hernandez", "Gonzalez", "Sanchez", "Ramirez", "Flores", "Morales", "Vazquez", "Castillo",
    "Rivera", "Gomez", "Diaz", "Cruz", "Reyes", "Chavez", "Romero", "Medina", "Guerrero", "Rojas",
    "Lopez", "Rodriguez", "Perez", "Torres", "Ruiz", "Mendoza", "Aguilar", "Ortiz", "Jimenez", "Salazar",
    "Dominguez", "Vargas", "Estrada", "Herrera", "Cortes", "Nunez", "Rios", "Cabrera", "Fuentes", "Ibarra",
    "Moreno", "Alvarez", "Gutierrez", "Mendez", "Castro", "Ramos", "Silva", "Delgado", "Vega", "Campos",
    "Juarez", "Sandoval", "Carrillo", "Escobar", "Contreras", "Navarro", "Pacheco", "Leon", "Marquez", "Luna",
    "Robles", "Trejo", "Acosta", "Soto", "Miranda", "Ochoa", "Valdez", "Bautista", "Rosales", "Arellano",
    "Zamora", "Espinoza", "Villanueva", "Lara"
];

// Salones: cada uno con su rango de alumnos, semestre, carrera y aula
const salones = [
    { clave: "1A", desde: 1, hasta: 29, semestre: 1, carrera: "Desarrollo de Software", aula: "B-101" },
    { clave: "1B", desde: 30, hasta: 57, semestre: 1, carrera: "Tecnologias de la Informacion", aula: "B-102" },
    { clave: "3A", desde: 58, hasta: 84, semestre: 3, carrera: "Desarrollo de Software", aula: "B-201" },
    { clave: "3B", desde: 85, hasta: 110, semestre: 3, carrera: "Tecnologias de la Informacion", aula: "B-202" }
];

// Los últimos 5 alumnos no tienen cuenta: se registran ellos mismos en la demo
const ALUMNOS_SIN_CUENTA = 5;

const catalogoMaterias = [
    // Semestre 1
    { clave: "MAT101", nombre: "Programacion", semestre: 1, creditos: 8 },
    { clave: "MAT102", nombre: "Matematicas", semestre: 1, creditos: 8 },
    { clave: "MAT103", nombre: "Ingles", semestre: 1, creditos: 6 },
    { clave: "MAT104", nombre: "Algoritmos", semestre: 1, creditos: 7 },
    { clave: "MAT105", nombre: "Estadistica", semestre: 1, creditos: 7 },
    { clave: "MAT106", nombre: "Sistemas Operativos", semestre: 1, creditos: 7 },
    { clave: "MAT107", nombre: "Redes", semestre: 1, creditos: 7 },
    { clave: "MAT108", nombre: "Bases de Datos", semestre: 1, creditos: 8 },
    { clave: "MAT109", nombre: "Gestion de Proyectos", semestre: 1, creditos: 6 },
    // Semestre 3
    { clave: "MAT301", nombre: "Programacion Orientada a Objetos", semestre: 3, creditos: 8 },
    { clave: "MAT302", nombre: "Estructuras de Datos", semestre: 3, creditos: 8 },
    { clave: "MAT303", nombre: "Desarrollo Web", semestre: 3, creditos: 8 },
    { clave: "MAT304", nombre: "Ingenieria de Software", semestre: 3, creditos: 7 },
    { clave: "MAT305", nombre: "Seguridad Informatica", semestre: 3, creditos: 7 },
    { clave: "MAT306", nombre: "Desarrollo Movil", semestre: 3, creditos: 8 },
    { clave: "MAT307", nombre: "Computacion en la Nube", semestre: 3, creditos: 7 },
    { clave: "MAT308", nombre: "Calidad de Software", semestre: 3, creditos: 6 },
    { clave: "MAT309", nombre: "Administracion de Servidores", semestre: 3, creditos: 7 },
    // Semestre 5 (en catálogo, sin grupos este periodo)
    { clave: "MAT501", nombre: "Inteligencia Artificial", semestre: 5, creditos: 8 },
    { clave: "MAT502", nombre: "Arquitectura de Software", semestre: 5, creditos: 8 }
];

const catalogoDocentes = [
    { nombre: "Erika del Rocio", apellidoPaterno: "Silva", apellidoMaterno: "Lopez", email: "erika.silva", especialidad: "Programacion" },
    { nombre: "Jorge Alberto", apellidoPaterno: "Ramirez", apellidoMaterno: "Torres", email: "jorge.ramirez", especialidad: "Matematicas" },
    { nombre: "Laura Patricia", apellidoPaterno: "Mendez", apellidoMaterno: "Ruiz", email: "laura.mendez", especialidad: "Ingles y Gestion" },
    { nombre: "Ricardo", apellidoPaterno: "Hernandez", apellidoMaterno: "Castillo", email: "ricardo.hernandez", especialidad: "Bases de Datos y Web" },
    { nombre: "Fernando", apellidoPaterno: "Ortiz", apellidoMaterno: "Navarro", email: "fernando.ortiz", especialidad: "Redes y Sistemas" },
    { nombre: "Gabriela", apellidoPaterno: "Morales", apellidoMaterno: "Vega", email: "gabriela.morales", especialidad: "Ingenieria de Software" },
    { nombre: "Hector", apellidoPaterno: "Luna", apellidoMaterno: "Paredes", email: "hector.luna", especialidad: "Seguridad y Nube" }
];

// Bloques de clase: L/Mi y Ma/J de 2 horas, viernes de 4 horas
const PATRONES = {
    LM: ["LUNES", "MIERCOLES"],
    MJ: ["MARTES", "JUEVES"],
    V: ["VIERNES"]
};

const BLOQUES = {
    "07": ["07:00", "09:00"],
    "09": ["09:00", "11:00"],
    "11": ["11:00", "13:00"],
    "13": ["13:00", "15:00"],
    "V": ["07:00", "11:00"]
};

// [materia, docente (1 a 7), patrón, bloque]; revisado sin empalmes por docente ni por salón
const horariosPorSalon = {
    "1A": [
        ["Programacion", 1, "LM", "07"],
        ["Matematicas", 2, "LM", "09"],
        ["Ingles", 3, "LM", "11"],
        ["Algoritmos", 2, "LM", "13"],
        ["Estadistica", 2, "MJ", "07"],
        ["Sistemas Operativos", 5, "MJ", "09"],
        ["Redes", 5, "MJ", "11"],
        ["Bases de Datos", 4, "MJ", "13"],
        ["Gestion de Proyectos", 3, "V", "V"]
    ],
    "1B": [
        ["Matematicas", 2, "LM", "07"],
        ["Programacion", 1, "LM", "09"],
        ["Algoritmos", 6, "LM", "11"],
        ["Ingles", 3, "LM", "13"],
        ["Sistemas Operativos", 5, "MJ", "07"],
        ["Estadistica", 2, "MJ", "09"],
        ["Gestion de Proyectos", 3, "MJ", "11"],
        ["Redes", 5, "MJ", "13"],
        ["Bases de Datos", 4, "V", "V"]
    ],
    "3A": [
        ["Desarrollo Web", 4, "LM", "07"],
        ["Ingenieria de Software", 6, "LM", "09"],
        ["Programacion Orientada a Objetos", 1, "LM", "11"],
        ["Estructuras de Datos", 1, "LM", "13"],
        ["Seguridad Informatica", 7, "MJ", "07"],
        ["Desarrollo Movil", 4, "MJ", "09"],
        ["Computacion en la Nube", 7, "MJ", "11"],
        ["Calidad de Software", 3, "MJ", "13"],
        ["Administracion de Servidores", 5, "V", "V"]
    ],
    "3B": [
        ["Estructuras de Datos", 6, "LM", "07"],
        ["Desarrollo Web", 4, "LM", "09"],
        ["Administracion de Servidores", 5, "LM", "11"],
        ["Ingenieria de Software", 6, "LM", "13"],
        ["Programacion Orientada a Objetos", 1, "MJ", "07"],
        ["Seguridad Informatica", 7, "MJ", "09"],
        ["Calidad de Software", 6, "MJ", "11"],
        ["Desarrollo Movil", 7, "MJ", "13"],
        ["Computacion en la Nube", 7, "V", "V"]
    ]
};

// Días con clase registrada: del 2 al 30 de noviembre de 2026, sin el 16 (feriado)
const INICIO_ASISTENCIAS = { anio: 2026, mes: 10, dia: 2 };  // mes 10 = noviembre
const FIN_ASISTENCIAS = { anio: 2026, mes: 10, dia: 30 };
const DIAS_FERIADOS = ["2026-11-16"];

const comentariosAsistencia = {
    PRESENTE: ["Participo en clase", "Entrego la practica", "Expuso su avance del proyecto", "Ayudo a sus companeros"],
    FALTA: ["No se presento a clase", "Sin aviso previo", "Falto al examen rapido"],
    RETARDO: ["Llego 15 minutos tarde", "Llego tarde por transporte", "Entro despues del pase de lista"],
    JUSTIFICADA: ["Presento justificante medico", "Asistio a evento academico", "Tramite escolar autorizado"]
};

// ==============================
// UTILIDADES
// ==============================

// Identificadores reproducibles: cada colección con su propio prefijo
function generarId(coleccion, numero) {
    return new ObjectId(
        coleccion.toString(16).padStart(2, "0") +
        numero.toString(16).padStart(22, "0")
    );
}

// Convertir las referencias a String
function referencia(id) {
    return id.toHexString();
}

// El backend guarda un LocalDate como la medianoche de la zona del servidor.
// Se usa la medianoche de Ciudad de México (06:00 UTC) para que las búsquedas
// por fecha del pase de lista encuentren estos registros.
function fechaLocal(anio, mes, dia) {
    return new Date(Date.UTC(anio, mes, dia, 6));
}

function claveFecha(fecha) {
    return fecha.toISOString().slice(0, 10);
}

// Número entre 0 y 99 que siempre sale igual para los mismos datos
function dado(...valores) {
    let h = 0x9e3779b9;
    for (const v of valores) {
        h = Math.imul(h ^ (v + 0x7f4a7c15), 0x85ebca6b);
        h ^= h >>> 13;
        h = Math.imul(h, 0xc2b2ae35);
        h ^= h >>> 16;
    }
    return (h >>> 0) % 100;
}

const DIAS_JS = ["DOMINGO", "LUNES", "MARTES", "MIERCOLES", "JUEVES", "VIERNES", "SABADO"];

// Eliminar índices del modelo anterior
async function eliminarIndiceObsoleto(db, coleccion, nombre) {
    const existe = await db.listCollections({ name: coleccion }).hasNext();
    if (!existe) return;

    const indices = await db.collection(coleccion).indexes();
    if (indices.some(indice => indice.name === nombre)) {
        await db.collection(coleccion).dropIndex(nombre);
        console.log(`Indice eliminado: ${coleccion}.${nombre}`);
    }
}

// ==============================
// CONSTRUCCIÓN DE LOS DATOS
// ==============================

function construirDatos(hashes) {
    const alumnos = [];
    const docentes = [];
    const materias = [];
    const usuarios = [];
    const grupos = [];
    const inscripciones = [];
    const asistencias = [];
    const calificaciones = [];

    // 1. ALUMNOS (110)
    for (const salon of salones) {
        for (let n = salon.desde; n <= salon.hasta; n++) {
            const i = n - 1;
            const matricula = `A2026${String(n).padStart(3, "0")}`;
            const anioNacimiento = salon.semestre === 1 ? 2008 : 2007;

            alumnos.push({
                _id: generarId(2, n),
                matricula,
                nombre: nombres[(i * 33) % nombres.length],
                apellidoPaterno: apellidos[(i * 5) % apellidos.length],
                apellidoMaterno: apellidos[(i * 23 + 11) % apellidos.length],
                email: `${matricula.toLowerCase()}@alumnos.${DOMINIO}`,
                telefono: `477${String(2000000 + n * 137).padStart(7, "0")}`,
                fechaNacimiento: fechaLocal(anioNacimiento, i % 12, (i % 28) + 1),
                carrera: salon.carrera,
                semestre: salon.semestre,
                activo: true,
                salon: salon.clave // Solo para armar inscripciones; se quita abajo
            });
        }
    }

    // 2. DOCENTES (7)
    catalogoDocentes.forEach((d, i) => {
        docentes.push({
            _id: generarId(4, i + 1),
            numeroEmpleado: `D${String(i + 1).padStart(4, "0")}`,
            nombre: d.nombre,
            apellidoPaterno: d.apellidoPaterno,
            apellidoMaterno: d.apellidoMaterno,
            email: `${d.email}@${DOMINIO}`,
            telefono: `477100${String(i + 1).padStart(4, "0")}`,
            especialidad: d.especialidad,
            activo: true
        });
    });

    // 3. MATERIAS (20)
    catalogoMaterias.forEach((m, i) => {
        materias.push({
            _id: generarId(3, i + 1),
            clave: m.clave,
            nombre: m.nombre,
            descripcion: `Asignatura de ${m.nombre}`,
            creditos: m.creditos,
            semestre: m.semestre,
            horasSemana: 4,
            activo: true
        });
    });
    const materiaPorNombre = Object.fromEntries(materias.map(m => [m.nombre, m]));

    // 4. USUARIOS: 2 admins, 7 profesores y 105 alumnos con cuenta
    const fechaRegistro = new Date(Date.UTC(2026, 7, 25, 18));

    [["admin", 1], ["control.escolar", 2]].forEach(([correo, n]) => {
        usuarios.push({
            _id: generarId(1, n),
            email: `${correo}@${DOMINIO}`,
            password: hashes.ADMIN,
            rol: "ADMIN",
            alumnoId: null,
            docenteId: null,
            activo: true,
            fechaRegistro
        });
    });

    docentes.forEach((docente, i) => {
        usuarios.push({
            _id: generarId(1, 101 + i),
            email: docente.email,
            password: hashes.PROFESOR,
            rol: "PROFESOR",
            alumnoId: null,
            docenteId: referencia(docente._id),
            activo: true,
            fechaRegistro
        });
    });

    const conCuenta = alumnos.slice(0, alumnos.length - ALUMNOS_SIN_CUENTA);
    conCuenta.forEach((alumno, i) => {
        usuarios.push({
            _id: generarId(1, 1001 + i),
            email: alumno.email, // Mismo correo que el alumno: el registro los compara
            password: hashes.ALUMNO,
            rol: "ALUMNO",
            alumnoId: referencia(alumno._id),
            docenteId: null,
            activo: true,
            fechaRegistro
        });
    });

    // 5. GRUPOS (36)
    let numeroGrupo = 1;
    for (const salon of salones) {
        for (const [nombreMateria, numDocente, patron, bloque] of horariosPorSalon[salon.clave]) {
            const materia = materiaPorNombre[nombreMateria];
            const [horaInicio, horaFin] = BLOQUES[bloque];

            grupos.push({
                _id: generarId(5, numeroGrupo++),
                clave: `${materia.clave}-${salon.clave}`,
                materiaId: referencia(materia._id),
                docenteId: referencia(docentes[numDocente - 1]._id),
                periodo: PERIODO,
                cupoMaximo: 30,
                horarios: PATRONES[patron].map(dia => ({
                    dia,
                    horaInicio,
                    horaFin,
                    aula: salon.aula
                })),
                activo: true,
                salon: salon.clave // Solo para armar inscripciones; se quita abajo
            });
        }
    }

    // 6. INSCRIPCIONES: cada alumno en los 9 grupos de su salón (990)
    let numeroInscripcion = 1;
    for (const alumno of alumnos) {
        for (const grupo of grupos.filter(g => g.salon === alumno.salon)) {
            inscripciones.push({
                _id: generarId(6, numeroInscripcion++),
                alumnoId: referencia(alumno._id),
                grupoId: referencia(grupo._id),
                fechaInscripcion: fechaLocal(2026, 8, 1),
                estado: "INSCRITO"
            });
        }
    }

    // 7. ASISTENCIAS: del 2 al 30 de noviembre, solo los días de clase de cada grupo
    const diasDeClase = [];
    for (let d = INICIO_ASISTENCIAS.dia; d <= FIN_ASISTENCIAS.dia; d++) {
        const fecha = fechaLocal(INICIO_ASISTENCIAS.anio, INICIO_ASISTENCIAS.mes, d);
        if (DIAS_FERIADOS.includes(claveFecha(fecha))) continue;
        diasDeClase.push({ fecha, dia: DIAS_JS[new Date(Date.UTC(2026, 10, d)).getUTCDay()], numero: d });
    }

    const grupoPorId = Object.fromEntries(grupos.map(g => [referencia(g._id), g]));
    let numeroAsistencia = 1;

    inscripciones.forEach((inscripcion, iIns) => {
        const grupo = grupoPorId[inscripcion.grupoId];
        const diasGrupo = grupo.horarios.map(h => h.dia);

        for (const clase of diasDeClase.filter(c => diasGrupo.includes(c.dia))) {
            const r = dado(iIns, clase.numero);

            // 85% presente, 7% falta, 5% retardo, 3% justificada
            const estado = r < 85 ? "PRESENTE" : r < 92 ? "FALTA" : r < 97 ? "RETARDO" : "JUSTIFICADA";

            // Todas las no presentes llevan comentario; de los presentes, cerca del 5%
            let observacion = null;
            const lista = comentariosAsistencia[estado];
            if (estado !== "PRESENTE" || dado(iIns, clase.numero, 7) < 5) {
                observacion = lista[(iIns + clase.numero) % lista.length];
            }

            asistencias.push({
                _id: generarId(7, numeroAsistencia++),
                grupoId: inscripcion.grupoId,
                alumnoId: inscripcion.alumnoId,
                fecha: clase.fecha,
                estado,
                observacion
            });
        }
    });

    // 8. CALIFICACIONES: parciales 1 y 2; el 3 queda para capturarlo en la demo
    const fechasParcial = { 1: new Date(Date.UTC(2026, 9, 2, 18)), 2: new Date(Date.UTC(2026, 10, 6, 18)) };
    let numeroCalificacion = 1;

    inscripciones.forEach((inscripcion, iIns) => {
        for (const parcial of [1, 2]) {
            const r = dado(iIns, parcial, 31);
            let nota;
            if (r < 10) {
                nota = 4 + (dado(iIns, parcial, 5) % 20) / 10;   // 4.0 a 5.9: reprobado
            } else if (r < 20) {
                nota = 6 + (dado(iIns, parcial, 9) % 10) / 10;   // 6.0 a 6.9
            } else {
                nota = 7 + (dado(iIns, parcial, 3) % 26) / 10;   // 7.0 a 9.5
            }
            nota = Math.round(nota * 10) / 10;

            calificaciones.push({
                _id: generarId(8, numeroCalificacion++),
                alumnoId: inscripcion.alumnoId,
                grupoId: inscripcion.grupoId,
                parcial,
                calificacion: new Double(nota),
                comentario: nota < 6
                    ? "Requiere mejorar su desempeno"
                    : nota < 8
                        ? "Desempeno aceptable"
                        : "Buen desempeno academico",
                fechaRegistro: fechasParcial[parcial]
            });
        }
    });

    // Quitar los campos auxiliares que no pertenecen al modelo
    alumnos.forEach(a => delete a.salon);
    grupos.forEach(g => delete g.salon);

    return { alumnos, docentes, materias, usuarios, grupos, inscripciones, asistencias, calificaciones };
}

// Revisa que los datos cumplan las reglas antes de tocar la base
function validar(datos) {
    const { docentes, grupos, inscripciones } = datos;

    for (const docente of docentes) {
        const suyos = grupos.filter(g => g.docenteId === referencia(docente._id));
        if (suyos.length < 5) {
            throw new Error(`El docente ${docente.numeroEmpleado} tiene menos de 5 grupos`);
        }
        const ocupados = new Set();
        for (const g of suyos) {
            for (const h of g.horarios) {
                const llave = `${h.dia} ${h.horaInicio}`;
                if (ocupados.has(llave)) {
                    throw new Error(`El docente ${docente.numeroEmpleado} tiene dos clases el ${llave}`);
                }
                ocupados.add(llave);
            }
        }
    }

    for (const grupo of grupos) {
        const inscritos = inscripciones.filter(i => i.grupoId === referencia(grupo._id)).length;
        if (inscritos > grupo.cupoMaximo) {
            throw new Error(`El grupo ${grupo.clave} rebasa el cupo`);
        }
    }
}

// ==============================
// PROGRAMA PRINCIPAL
// ==============================

async function main() {

    if (!uri || !password) {
        throw new Error("Configura MONGO_URI y SEED_PASSWORD en database/seed/.env");
    }
    if (password.length < 8) {
        throw new Error("SEED_PASSWORD debe tener al menos 8 caracteres");
    }

    const reiniciar = process.argv.includes("--reset");
    const client = new MongoClient(uri);

    try {
        await client.connect();
        const db = client.db(DB_NAME);
        console.log("Conexion exitosa a MongoDB Atlas");

        // Un hash por rol
        const hashes = {};
        for (const [rol, prefijo] of Object.entries(PREFIJOS)) {
            hashes[rol] = await bcrypt.hash(prefijo + password, 10);
        }

        const datos = construirDatos(hashes);
        validar(datos);

        // Sin --reset no se toca una base que ya tiene datos
        if (!reiniciar) {
            for (const nombre of Object.keys(datos)) {
                if (await db.collection(nombre).estimatedDocumentCount() > 0) {
                    throw new Error(
                        `Ya hay datos en ${nombre}. Respalda la base y vuelve a correr con --reset.`
                    );
                }
            }
        }

        if (reiniciar) {
            for (const nombre of Object.keys(datos)) {
                const { deletedCount } = await db.collection(nombre).deleteMany({});
                console.log(`Coleccion vaciada: ${nombre} (${deletedCount})`);
            }
            await eliminarIndiceObsoleto(db, "alumnos", "usuarioId_1");
            await eliminarIndiceObsoleto(db, "docentes", "usuarioId_1");
            await eliminarIndiceObsoleto(db, "asistencias", "alumnoId_1_grupoId_1_fecha_1");
        }

        // Insertar en orden
        for (const [nombre, documentos] of Object.entries(datos)) {
            await db.collection(nombre).insertMany(documentos, { ordered: true });
            console.log(`Coleccion cargada: ${nombre}`);
        }

        // Índices únicos
        await db.collection("usuarios").createIndex({ email: 1 }, { unique: true });
        await db.collection("alumnos").createIndex({ matricula: 1 }, { unique: true });
        await db.collection("alumnos").createIndex({ email: 1 }, { unique: true });
        await db.collection("docentes").createIndex({ numeroEmpleado: 1 }, { unique: true });
        await db.collection("docentes").createIndex({ email: 1 }, { unique: true });
        await db.collection("materias").createIndex({ clave: 1 }, { unique: true });
        await db.collection("grupos").createIndex({ clave: 1 }, { unique: true });
        await db.collection("inscripciones").createIndex({ alumnoId: 1, grupoId: 1 }, { unique: true });
        await db.collection("asistencias").createIndex({ grupoId: 1, alumnoId: 1, fecha: 1 }, { unique: true });
        await db.collection("calificaciones").createIndex({ alumnoId: 1, grupoId: 1, parcial: 1 }, { unique: true });

        // Resultados
        let total = 0;
        console.log("-----------------------------");
        for (const nombre of Object.keys(datos)) {
            const cantidad = await db.collection(nombre).countDocuments();
            console.log(`${nombre}: ${cantidad} registros`);
            total += cantidad;
        }
        console.log("-----------------------------");
        console.log(`Total: ${total} registros`);

        const sinCuenta = datos.alumnos.slice(-ALUMNOS_SIN_CUENTA).map(a => a.matricula);
        console.log(`Alumnos sin cuenta (para la demo del registro): ${sinCuenta.join(", ")}`);
        console.log("Datos de prueba cargados correctamente");

    } finally {
        await client.close();
    }
}

// Permite revisar los conteos sin conectarse: node seed.js --dry-run
if (process.argv.includes("--dry-run")) {
    const datos = construirDatos({ ADMIN: "x", PROFESOR: "x", ALUMNO: "x" });
    validar(datos);
    for (const [nombre, documentos] of Object.entries(datos)) {
        console.log(`${nombre}: ${documentos.length}`);
    }
} else {
    main().catch(error => {
        console.error("Error:", error.message);
        process.exitCode = 1;
    });
}