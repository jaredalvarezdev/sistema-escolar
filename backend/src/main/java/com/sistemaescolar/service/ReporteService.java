package com.sistemaescolar.service;

import com.sistemaescolar.dto.PromedioResponse;
import com.sistemaescolar.dto.ReprobadoResponse;
import com.sistemaescolar.exception.ResourceNotFoundException;
import com.sistemaescolar.model.Alumno;
import com.sistemaescolar.model.Calificacion;
import com.sistemaescolar.model.EstadoInscripcion;
import com.sistemaescolar.model.Grupo;
import com.sistemaescolar.repository.AlumnoRepository;
import com.sistemaescolar.repository.CalificacionRepository;
import com.sistemaescolar.repository.GrupoRepository;
import com.sistemaescolar.repository.InscripcionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import static com.sistemaescolar.util.TextoUtil.esVacio;

/**
 * Reportes de calificaciones: promedio por alumno, promedio por grupo y reprobados.
 * El promedio se calcula sobre los parciales registrados de un alumno en un grupo,
 * y un promedio menor a 6 es reprobado. Los reportes de grupo y de reprobados
 * consideran solo alumnos con inscripcion INSCRITO.
 */
@Service
@RequiredArgsConstructor
public class ReporteService {

    private static final double PROMEDIO_MINIMO_APROBATORIO = 6.0;

    private final CalificacionRepository calificacionRepository;
    private final AlumnoRepository alumnoRepository;
    private final GrupoRepository grupoRepository;
    private final InscripcionRepository inscripcionRepository;

    // Llave para agrupar las calificaciones de un alumno en un grupo
    private record AlumnoGrupo(String alumnoId, String grupoId) {
    }

    // Promedio sin redondear de un alumno en un grupo y cuantas calificaciones lo forman
    private record Resumen(AlumnoGrupo llave, double promedio, int total) {
    }

    // Promedio del alumno en cada grupo donde tiene calificaciones (historial completo)
    public List<PromedioResponse> promedioPorAlumno(String alumnoId) {
        Alumno alumno = obtenerAlumno(alumnoId.trim());

        List<Resumen> resumenes =
                resumir(calificacionRepository.findByAlumnoId(alumno.getId()));
        Map<String, Grupo> grupos = gruposPorId(
                resumenes.stream().map(r -> r.llave().grupoId()).toList()
        );

        return resumenes.stream()
                .map(r -> new PromedioResponse(
                        alumno.getId(),
                        alumno.getMatricula(),
                        nombreCompleto(alumno),
                        r.llave().grupoId(),
                        claveGrupo(grupos.get(r.llave().grupoId())),
                        redondear(r.promedio()),
                        r.total()))
                .toList();
    }

    // Promedio del grupo = promedio de los promedios de sus alumnos inscritos (todos pesan igual)
    public PromedioResponse promedioPorGrupo(String grupoId) {
        Grupo grupo = obtenerGrupo(grupoId.trim());

        List<Resumen> inscritos =
                resumir(calificacionRepository.findByGrupoId(grupo.getId())).stream()
                        .filter(this::estaInscrito)
                        .toList();

        if (inscritos.isEmpty()) {
            return new PromedioResponse(
                    null, null, null, grupo.getId(), grupo.getClave(), null, 0
            );
        }

        double promedioGrupo = inscritos.stream()
                .mapToDouble(Resumen::promedio)
                .average()
                .orElse(0.0);
        int total = inscritos.stream().mapToInt(Resumen::total).sum();

        return new PromedioResponse(
                null,
                null,
                null,
                grupo.getId(),
                grupo.getClave(),
                redondear(promedioGrupo),
                total
        );
    }

    // Alumnos inscritos con promedio menor a 6; grupoId es opcional (null = todos los grupos)
    public List<ReprobadoResponse> reprobados(String grupoId) {
        List<Calificacion> calificaciones;

        if (!esVacio(grupoId)) {
            Grupo grupo = obtenerGrupo(grupoId.trim());
            calificaciones = calificacionRepository.findByGrupoId(grupo.getId());
        } else {
            calificaciones = calificacionRepository.findAll();
        }

        // Primero se descartan los aprobados (en memoria) y luego se revisa la inscripcion
        List<Resumen> reprobados = resumir(calificaciones).stream()
                .filter(r -> esReprobado(redondear(r.promedio())))
                .filter(this::estaInscrito)
                .sorted(Comparator.comparingDouble(Resumen::promedio))
                .toList();

        Map<String, Alumno> alumnos = alumnosPorId(
                reprobados.stream().map(r -> r.llave().alumnoId()).toList()
        );
        Map<String, Grupo> grupos = gruposPorId(
                reprobados.stream().map(r -> r.llave().grupoId()).toList()
        );

        return reprobados.stream()
                .map(r -> {
                    Alumno alumno = alumnos.get(r.llave().alumnoId());
                    Grupo grupo = grupos.get(r.llave().grupoId());
                    return new ReprobadoResponse(
                            r.llave().alumnoId(),
                            alumno != null ? alumno.getMatricula() : null,
                            nombreCompleto(alumno),
                            r.llave().grupoId(),
                            claveGrupo(grupo),
                            redondear(r.promedio()),
                            r.total());
                })
                .toList();
    }

    // Agrupa por alumno y grupo, y calcula el promedio sin redondear de cada uno
    private List<Resumen> resumir(List<Calificacion> calificaciones) {
        return calificaciones.stream()
                .collect(Collectors.groupingBy(
                        c -> new AlumnoGrupo(c.getAlumnoId(), c.getGrupoId()),
                        LinkedHashMap::new,
                        Collectors.toList()))
                .entrySet().stream()
                .map(e -> new Resumen(
                        e.getKey(),
                        e.getValue().stream()
                                .mapToDouble(Calificacion::getCalificacion)
                                .average()
                                .orElse(0.0),
                        e.getValue().size()))
                .toList();
    }

    private boolean estaInscrito(Resumen resumen) {
        return inscripcionRepository.existsByAlumnoIdAndGrupoIdAndEstado(
                resumen.llave().alumnoId(),
                resumen.llave().grupoId(),
                EstadoInscripcion.INSCRITO
        );
    }

    private double redondear(double valor) {
        return Math.round(valor * 100.0) / 100.0;
    }

    // Regla: promedio menor a 6 = reprobado (6.0 exacto aprueba)
    private boolean esReprobado(double promedio) {
        return promedio < PROMEDIO_MINIMO_APROBATORIO;
    }

    private Alumno obtenerAlumno(String id) {
        return alumnoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No existe el alumno con id " + id
                ));
    }

    private Grupo obtenerGrupo(String id) {
        return grupoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No existe el grupo con id " + id
                ));
    }

    // Trae los alumnos en una sola consulta para no consultar uno por uno
    private Map<String, Alumno> alumnosPorId(List<String> ids) {
        return alumnoRepository.findAllById(ids.stream().distinct().toList()).stream()
                .collect(Collectors.toMap(Alumno::getId, a -> a));
    }

    // Trae los grupos en una sola consulta para no consultar uno por uno
    private Map<String, Grupo> gruposPorId(List<String> ids) {
        return grupoRepository.findAllById(ids.stream().distinct().toList()).stream()
                .collect(Collectors.toMap(Grupo::getId, g -> g));
    }

    private String nombreCompleto(Alumno alumno) {
        if (alumno == null) {
            return null;
        }
        return alumno.getNombre() + " " + alumno.getApellidoPaterno();
    }

    private String claveGrupo(Grupo grupo) {
        return grupo != null ? grupo.getClave() : null;
    }
}