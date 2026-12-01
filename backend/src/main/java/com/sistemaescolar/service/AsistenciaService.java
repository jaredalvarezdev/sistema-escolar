package com.sistemaescolar.service;

import com.sistemaescolar.dto.AsistenciaRequest;
import com.sistemaescolar.dto.AsistenciaResponse;
import com.sistemaescolar.exception.BusinessRuleException;
import com.sistemaescolar.exception.DuplicateResourceException;
import com.sistemaescolar.exception.ResourceNotFoundException;
import com.sistemaescolar.model.Asistencia;
import com.sistemaescolar.model.EstadoInscripcion;
import com.sistemaescolar.repository.AsistenciaRepository;
import com.sistemaescolar.repository.InscripcionRepository;
import com.sistemaescolar.security.PermisoGrupo;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Objects;

import static com.sistemaescolar.util.TextoUtil.esVacio;
import static com.sistemaescolar.util.TextoUtil.limpiarOpcional;

/**
 * Lógica del pase de lista: un registro por alumno, grupo y fecha
 * (índice único grupoId + alumnoId + fecha).
 */
@Service
@RequiredArgsConstructor
public class AsistenciaService {

    private static final String MENSAJE_DUPLICADO =
            "Ya existe una asistencia para el alumno, grupo y fecha indicados";

    private final AsistenciaRepository asistenciaRepository;
    private final InscripcionRepository inscripcionRepository;
    private final PermisoGrupo permisoGrupo;

    // Filtros: grupo + fecha (pase de lista), grupo, alumno, alumno + grupo o todas
    public List<AsistenciaResponse> listar(String alumnoId, String grupoId, LocalDate fecha) {
        boolean filtrarAlumno = !esVacio(alumnoId);
        boolean filtrarGrupo = !esVacio(grupoId);

        List<Asistencia> asistencias;
        if (filtrarGrupo && fecha != null) {
            asistencias = asistenciaRepository.findByGrupoIdAndFecha(grupoId.trim(), fecha);
            if (filtrarAlumno) {
                asistencias = asistencias.stream().filter(a -> a.getAlumnoId().equals(alumnoId.trim())).toList();
            }
        } else if (filtrarAlumno && filtrarGrupo) {
            asistencias = asistenciaRepository.findByAlumnoIdAndGrupoId(alumnoId.trim(), grupoId.trim());
        } else if (filtrarAlumno) {
            asistencias = asistenciaRepository.findByAlumnoId(alumnoId.trim());
        } else if (filtrarGrupo) {
            asistencias = asistenciaRepository.findByGrupoId(grupoId.trim());
        } else {
            asistencias = asistenciaRepository.findAll();
        }

        return asistencias.stream().map(this::aResponse).toList();
    }

    // 404 si no existe
    public AsistenciaResponse obtener(String id) {
        return aResponse(obtenerEntidad(id));
    }

    // 403 si el profesor no tiene asignado el grupo; 400 si el alumno no está inscrito; 409 si ya hay asistencia ese día
    public AsistenciaResponse crear(AsistenciaRequest request) {
        String alumnoId = request.alumnoId().trim();
        String grupoId = request.grupoId().trim();

        permisoGrupo.validarDocenteDelGrupo(grupoId);
        validarInscrito(alumnoId, grupoId);
        validarDuplicado(grupoId, alumnoId, request.fecha());

        Asistencia asistencia = new Asistencia();
        copiarDatos(asistencia, request, alumnoId, grupoId);
        return aResponse(guardar(asistencia));
    }

    // Corrige un registro; si cambia alumno, grupo o fecha se vuelve a validar
    public AsistenciaResponse actualizar(String id, AsistenciaRequest request) {
        Asistencia asistencia = obtenerEntidad(id);

        String alumnoId = request.alumnoId().trim();
        String grupoId = request.grupoId().trim();

        // El profesor debe tener asignado el grupo actual del registro y el nuevo
        permisoGrupo.validarDocenteDelGrupo(asistencia.getGrupoId());
        if (!Objects.equals(asistencia.getGrupoId(), grupoId)) {
            permisoGrupo.validarDocenteDelGrupo(grupoId);
        }

        boolean cambioAlumnoOGrupo = !Objects.equals(asistencia.getAlumnoId(), alumnoId)
                || !Objects.equals(asistencia.getGrupoId(), grupoId);
        boolean cambioFecha = !Objects.equals(asistencia.getFecha(), request.fecha());

        if (cambioAlumnoOGrupo) {
            validarInscrito(alumnoId, grupoId);
        }
        if (cambioAlumnoOGrupo || cambioFecha) {
            validarDuplicado(grupoId, alumnoId, request.fecha());
        }

        copiarDatos(asistencia, request, alumnoId, grupoId);
        return aResponse(guardar(asistencia));
    }

    private Asistencia obtenerEntidad(String id) {
        return asistenciaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("No existe la asistencia con id " + id));
    }

    // Solo se pasa lista a alumnos con inscripción activa en el grupo
    private void validarInscrito(String alumnoId, String grupoId) {
        if (!inscripcionRepository.existsByAlumnoIdAndGrupoIdAndEstado(alumnoId, grupoId, EstadoInscripcion.INSCRITO)) {
            throw new BusinessRuleException("El alumno no esta inscrito en el grupo indicado");
        }
    }

    private void validarDuplicado(String grupoId, String alumnoId, LocalDate fecha) {
        if (asistenciaRepository.existsByGrupoIdAndAlumnoIdAndFecha(grupoId, alumnoId, fecha)) {
            throw new DuplicateResourceException(MENSAJE_DUPLICADO);
        }
    }

    // Traduce la violación del índice único ante solicitudes al mismo tiempo
    private Asistencia guardar(Asistencia asistencia) {
        try {
            return asistenciaRepository.save(asistencia);
        } catch (DuplicateKeyException e) {
            throw new DuplicateResourceException(MENSAJE_DUPLICADO);
        }
    }

    private void copiarDatos(Asistencia asistencia, AsistenciaRequest request, String alumnoId, String grupoId) {
        asistencia.setAlumnoId(alumnoId);
        asistencia.setGrupoId(grupoId);
        asistencia.setFecha(request.fecha());
        asistencia.setEstado(request.estado());
        asistencia.setObservacion(limpiarOpcional(request.observacion()));
    }

    private AsistenciaResponse aResponse(Asistencia asistencia) {
        return new AsistenciaResponse(
                asistencia.getId(),
                asistencia.getAlumnoId(),
                asistencia.getGrupoId(),
                asistencia.getFecha(),
                asistencia.getEstado(),
                asistencia.getObservacion()
        );
    }
}