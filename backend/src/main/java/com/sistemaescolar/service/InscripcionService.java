package com.sistemaescolar.service;

import com.sistemaescolar.dto.InscripcionRequest;
import com.sistemaescolar.dto.InscripcionResponse;
import com.sistemaescolar.exception.BusinessRuleException;
import com.sistemaescolar.exception.DuplicateResourceException;
import com.sistemaescolar.exception.ResourceNotFoundException;
import com.sistemaescolar.model.Alumno;
import com.sistemaescolar.model.EstadoInscripcion;
import com.sistemaescolar.model.Grupo;
import com.sistemaescolar.model.Inscripcion;
import com.sistemaescolar.repository.AlumnoRepository;
import com.sistemaescolar.repository.GrupoRepository;
import com.sistemaescolar.repository.InscripcionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

import static com.sistemaescolar.util.TextoUtil.esVacio;

/**
 * Lógica de inscripciones: inscribir, dar de baja y consultar.
 * Un alumno tiene una sola inscripción por grupo (índice único alumnoId + grupoId);
 * si se dio de baja y se vuelve a inscribir, se reactiva la misma.
 */
@Service
@RequiredArgsConstructor
public class InscripcionService {

    private static final String MENSAJE_DUPLICADO = "El alumno ya esta inscrito en este grupo";

    private final InscripcionRepository inscripcionRepository;
    private final AlumnoRepository alumnoRepository;
    private final GrupoRepository grupoRepository;

    // Filtra por alumno, por grupo o por ambos
    public List<InscripcionResponse> listar(String alumnoId, String grupoId) {
        boolean filtrarAlumno = !esVacio(alumnoId);
        boolean filtrarGrupo = !esVacio(grupoId);

        List<Inscripcion> inscripciones;
        if (filtrarAlumno && filtrarGrupo) {
            inscripciones = inscripcionRepository.findByAlumnoIdAndGrupoId(alumnoId.trim(), grupoId.trim())
                    .map(List::of)
                    .orElse(List.of());
        } else if (filtrarAlumno) {
            inscripciones = inscripcionRepository.findByAlumnoId(alumnoId.trim());
        } else if (filtrarGrupo) {
            inscripciones = inscripcionRepository.findByGrupoId(grupoId.trim());
        } else {
            inscripciones = inscripcionRepository.findAll();
        }

        return inscripciones.stream().map(this::aResponse).toList();
    }

    // 404 si no existe
    public InscripcionResponse obtener(String id) {
        return aResponse(obtenerEntidad(id));
    }

    // 404 si no existe el alumno o el grupo; 400 si están dados de baja o el grupo está lleno; 409 si ya está inscrito
    public InscripcionResponse inscribir(InscripcionRequest request) {
        String alumnoId = request.alumnoId().trim();
        String grupoId = request.grupoId().trim();

        validarAlumnoActivo(alumnoId);
        Grupo grupo = obtenerGrupoActivo(grupoId);
        validarCupo(grupo);

        Inscripcion inscripcion = inscripcionRepository.findByAlumnoIdAndGrupoId(alumnoId, grupoId)
                .orElse(null);

        if (inscripcion != null && inscripcion.getEstado() == EstadoInscripcion.INSCRITO) {
            throw new DuplicateResourceException(MENSAJE_DUPLICADO);
        }

        // Nueva inscripción o reactivación de una que se había dado de baja
        if (inscripcion == null) {
            inscripcion = new Inscripcion();
            inscripcion.setAlumnoId(alumnoId);
            inscripcion.setGrupoId(grupoId);
        }
        inscripcion.setFechaInscripcion(LocalDate.now());
        inscripcion.setEstado(EstadoInscripcion.INSCRITO);

        return aResponse(guardar(inscripcion));
    }

    // Baja lógica; 400 si ya estaba dada de baja
    public InscripcionResponse darDeBaja(String id) {
        Inscripcion inscripcion = obtenerEntidad(id);
        if (inscripcion.getEstado() == EstadoInscripcion.BAJA) {
            throw new BusinessRuleException("La inscripcion ya esta dada de baja");
        }
        inscripcion.setEstado(EstadoInscripcion.BAJA);
        return aResponse(inscripcionRepository.save(inscripcion));
    }

    private Inscripcion obtenerEntidad(String id) {
        return inscripcionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("No existe la inscripcion con id " + id));
    }

    private void validarAlumnoActivo(String alumnoId) {
        Alumno alumno = alumnoRepository.findById(alumnoId)
                .orElseThrow(() -> new ResourceNotFoundException("No existe el alumno con id " + alumnoId));
        if (!Boolean.TRUE.equals(alumno.getActivo())) {
            throw new BusinessRuleException("El alumno esta dado de baja");
        }
    }

    private Grupo obtenerGrupoActivo(String grupoId) {
        Grupo grupo = grupoRepository.findById(grupoId)
                .orElseThrow(() -> new ResourceNotFoundException("No existe el grupo con id " + grupoId));
        if (!Boolean.TRUE.equals(grupo.getActivo())) {
            throw new BusinessRuleException("El grupo esta inactivo");
        }
        return grupo;
    }

    // Solo cuentan las inscripciones activas
    private void validarCupo(Grupo grupo) {
        long inscritos = inscripcionRepository.countByGrupoIdAndEstado(grupo.getId(), EstadoInscripcion.INSCRITO);
        if (grupo.getCupoMaximo() != null && inscritos >= grupo.getCupoMaximo()) {
            throw new BusinessRuleException("El grupo ya no tiene cupo disponible");
        }
    }

    // Traduce la violación del índice único ante solicitudes al mismo tiempo
    private Inscripcion guardar(Inscripcion inscripcion) {
        try {
            return inscripcionRepository.save(inscripcion);
        } catch (DuplicateKeyException e) {
            throw new DuplicateResourceException(MENSAJE_DUPLICADO);
        }
    }

    private InscripcionResponse aResponse(Inscripcion inscripcion) {
        return new InscripcionResponse(
                inscripcion.getId(),
                inscripcion.getAlumnoId(),
                inscripcion.getGrupoId(),
                inscripcion.getFechaInscripcion(),
                inscripcion.getEstado()
        );
    }
}