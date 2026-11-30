package com.sistemaescolar.service;

import com.sistemaescolar.dto.CalificacionRequest;
import com.sistemaescolar.dto.CalificacionResponse;
import com.sistemaescolar.exception.BusinessRuleException;
import com.sistemaescolar.exception.DuplicateResourceException;
import com.sistemaescolar.exception.ResourceNotFoundException;
import com.sistemaescolar.model.Alumno;
import com.sistemaescolar.model.Calificacion;
import com.sistemaescolar.model.EstadoInscripcion;
import com.sistemaescolar.model.Grupo;
import com.sistemaescolar.repository.AlumnoRepository;
import com.sistemaescolar.repository.CalificacionRepository;
import com.sistemaescolar.repository.GrupoRepository;
import com.sistemaescolar.repository.InscripcionRepository;
import com.sistemaescolar.security.PermisoGrupo;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;

import static com.sistemaescolar.util.TextoUtil.esVacio;

/**
 * Lógica del CRUD de calificaciones.
 */
@Service
@RequiredArgsConstructor
public class CalificacionService {

    private static final String MENSAJE_DUPLICADO =
            "Ya existe una calificacion para el alumno, grupo y parcial indicados";

    private final CalificacionRepository calificacionRepository;
    private final AlumnoRepository alumnoRepository;
    private final GrupoRepository grupoRepository;
    private final InscripcionRepository inscripcionRepository;
    private final PermisoGrupo permisoGrupo;

    public List<CalificacionResponse> listar(String alumnoId, String grupoId) {
        List<Calificacion> calificaciones;

        boolean filtrarAlumno = !esVacio(alumnoId);
        boolean filtrarGrupo = !esVacio(grupoId);

        if (filtrarAlumno && filtrarGrupo) {
            calificaciones = calificacionRepository
                    .findByAlumnoIdAndGrupoIdOrderByParcialAsc(
                            alumnoId.trim(),
                            grupoId.trim()
                    );
        } else if (filtrarAlumno) {
            calificaciones = calificacionRepository.findByAlumnoId(alumnoId.trim());
        } else if (filtrarGrupo) {
            calificaciones = calificacionRepository.findByGrupoId(grupoId.trim());
        } else {
            calificaciones = calificacionRepository.findAll();
        }

        return calificaciones.stream()
                .map(this::aResponse)
                .toList();
    }

    public CalificacionResponse obtener(String id) {
        return aResponse(obtenerEntidad(id));
    }

    // 403 si el profesor no tiene asignado el grupo
    public CalificacionResponse crear(CalificacionRequest request) {
        String alumnoId = request.alumnoId().trim();
        String grupoId = request.grupoId().trim();

        permisoGrupo.validarDocenteDelGrupo(grupoId);
        validarAlumnoInscrito(alumnoId, grupoId);
        validarDuplicado(alumnoId, grupoId, request.parcial());

        Calificacion calificacion = new Calificacion();
        copiarDatos(calificacion, request, alumnoId, grupoId);
        calificacion.setFechaRegistro(LocalDateTime.now());

        return aResponse(guardar(calificacion));
    }

    public CalificacionResponse actualizar(String id, CalificacionRequest request) {
        Calificacion calificacion = obtenerEntidad(id);

        String alumnoId = request.alumnoId().trim();
        String grupoId = request.grupoId().trim();

        // El profesor debe tener asignado el grupo actual del registro y el nuevo
        permisoGrupo.validarDocenteDelGrupo(calificacion.getGrupoId());
        if (!Objects.equals(calificacion.getGrupoId(), grupoId)) {
            permisoGrupo.validarDocenteDelGrupo(grupoId);
        }

        boolean cambioAlumnoOGrupo =
                !Objects.equals(calificacion.getAlumnoId(), alumnoId)
                        || !Objects.equals(calificacion.getGrupoId(), grupoId);

        boolean cambioParcial =
                !Objects.equals(calificacion.getParcial(), request.parcial());

        // La inscripcion solo se revalida si cambia el alumno o el grupo
        if (cambioAlumnoOGrupo) {
            validarAlumnoInscrito(alumnoId, grupoId);
        }

        // El duplicado se revisa si cambia cualquier parte de la llave academica
        if (cambioAlumnoOGrupo || cambioParcial) {
            validarDuplicado(alumnoId, grupoId, request.parcial());
        }

        copiarDatos(calificacion, request, alumnoId, grupoId);

        return aResponse(guardar(calificacion));
    }

    private Calificacion obtenerEntidad(String id) {
        return calificacionRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "No existe la calificacion con id " + id
                        )
                );
    }

    /**
     * Guarda y traduce la violacion del indice unico (alumnoId + grupoId + parcial)
     * ante solicitudes concurrentes.
     */
    private Calificacion guardar(Calificacion calificacion) {
        try {
            return calificacionRepository.save(calificacion);
        } catch (DuplicateKeyException e) {
            throw new DuplicateResourceException(MENSAJE_DUPLICADO);
        }
    }

    private void validarDuplicado(String alumnoId, String grupoId, Integer parcial) {
        if (calificacionRepository.existsByAlumnoIdAndGrupoIdAndParcial(
                alumnoId,
                grupoId,
                parcial
        )) {
            throw new DuplicateResourceException(MENSAJE_DUPLICADO);
        }
    }

    private void validarAlumnoInscrito(String alumnoId, String grupoId) {
        Alumno alumno = alumnoRepository.findById(alumnoId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No existe el alumno con id " + alumnoId));

        if (!Boolean.TRUE.equals(alumno.getActivo())) {
            throw new BusinessRuleException("El alumno esta dado de baja");
        }

        Grupo grupo = grupoRepository.findById(grupoId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No existe el grupo con id " + grupoId));

        if (!Boolean.TRUE.equals(grupo.getActivo())) {
            throw new BusinessRuleException("El grupo esta inactivo");
        }

        if (!inscripcionRepository.existsByAlumnoIdAndGrupoIdAndEstado(
                alumnoId,
                grupoId,
                EstadoInscripcion.INSCRITO
        )) {
            throw new BusinessRuleException(
                    "El alumno no esta inscrito en el grupo indicado"
            );
        }
    }

    private void copiarDatos(
            Calificacion calificacion,
            CalificacionRequest request,
            String alumnoId,
            String grupoId
    ) {
        calificacion.setAlumnoId(alumnoId);
        calificacion.setGrupoId(grupoId);
        calificacion.setParcial(request.parcial());
        calificacion.setCalificacion(request.calificacion());
        calificacion.setComentario(request.comentario());
    }

    private CalificacionResponse aResponse(Calificacion calificacion) {
        return new CalificacionResponse(
                calificacion.getId(),
                calificacion.getAlumnoId(),
                calificacion.getGrupoId(),
                calificacion.getParcial(),
                calificacion.getCalificacion(),
                calificacion.getComentario(),
                calificacion.getFechaRegistro()
        );
    }
}