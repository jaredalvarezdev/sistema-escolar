package com.sistemaescolar.service;

import com.sistemaescolar.dto.AlumnoRequest;
import com.sistemaescolar.exception.BusinessRuleException;
import com.sistemaescolar.exception.DuplicateResourceException;
import com.sistemaescolar.exception.ResourceNotFoundException;
import com.sistemaescolar.model.Alumno;
import com.sistemaescolar.repository.AlumnoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * Lógica del CRUD de alumnos.
 */
@Service
@RequiredArgsConstructor
public class AlumnoService {

    private final AlumnoRepository alumnoRepository;

    // Activos por defecto; todas si se pide
    public List<Alumno> listar(boolean todas, String buscar) {
        List<Alumno> alumnos;

        if (buscar == null || buscar.isBlank()) {
            alumnos = todas ? alumnoRepository.findAll() : alumnoRepository.findByActivoTrue();
        } else {
            String texto = buscar.trim();
            alumnos = alumnoRepository
                    .findByNombreContainingIgnoreCaseOrApellidoPaternoContainingIgnoreCaseOrApellidoMaternoContainingIgnoreCaseOrMatriculaContainingIgnoreCaseOrEmailContainingIgnoreCase(
                            texto, texto, texto, texto, texto
                    );
            if (!todas) {
                alumnos = alumnos.stream()
                        .filter(alumno -> Boolean.TRUE.equals(alumno.getActivo()))
                        .toList();
            }
        }

        return alumnos;
    }

    // 404 si no existe
    public Alumno obtener(String id) {
        return alumnoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("No existe el alumno con id " + id));
    }

    // 409 si la matrícula o el correo ya existen
    public Alumno crear(AlumnoRequest request) {
        String matricula = normalizarMatricula(request.matricula());
        String email = normalizarEmail(request.email());
        validarDuplicados(matricula, email);

        Alumno alumno = new Alumno();
        copiarDatos(alumno, request, matricula, email);
        alumno.setActivo(true);
        return alumnoRepository.save(alumno);
    }

    // 400 si está dado de baja; 409 si cambia matrícula o correo a uno existente
    public Alumno actualizar(String id, AlumnoRequest request) {
        Alumno alumno = obtener(id);
        if (!estaActivo(alumno)) {
            throw new BusinessRuleException("No se puede editar un alumno dado de baja");
        }

        String matricula = normalizarMatricula(request.matricula());
        String email = normalizarEmail(request.email());
        if (!matricula.equals(alumno.getMatricula()) || !email.equals(alumno.getEmail())) {
            validarDuplicadosExceptoActual(alumno, matricula, email);
        }

        copiarDatos(alumno, request, matricula, email);
        return alumnoRepository.save(alumno);
    }

    // Baja lógica; 400 si ya estaba dado de baja
    public void darDeBaja(String id) {
        Alumno alumno = obtener(id);
        if (!estaActivo(alumno)) {
            throw new BusinessRuleException("El alumno ya está dado de baja");
        }
        alumno.setActivo(false);
        alumnoRepository.save(alumno);
    }

    // Reactiva un alumno; 400 si ya estaba activo
    public Alumno activar(String id) {
        Alumno alumno = obtener(id);
        if (estaActivo(alumno)) {
            throw new BusinessRuleException("El alumno ya está activo");
        }
        alumno.setActivo(true);
        return alumnoRepository.save(alumno);
    }

    private boolean estaActivo(Alumno alumno) {
        return Boolean.TRUE.equals(alumno.getActivo());
    }

    private void validarDuplicados(String matricula, String email) {
        if (alumnoRepository.existsByMatricula(matricula)) {
            throw new DuplicateResourceException("Ya existe un alumno con la matrícula " + matricula);
        }
        if (alumnoRepository.existsByEmail(email)) {
            throw new DuplicateResourceException("Ya existe un alumno con el correo " + email);
        }
    }

    private void validarDuplicadosExceptoActual(Alumno actual, String matricula, String email) {
        alumnoRepository.findByMatricula(matricula)
                .filter(alumno -> !alumno.getId().equals(actual.getId()))
                .ifPresent(alumno -> {
                    throw new DuplicateResourceException("Ya existe un alumno con la matrícula " + matricula);
                });

        alumnoRepository.findAll().stream()
                .filter(alumno -> email.equalsIgnoreCase(alumno.getEmail()))
                .filter(alumno -> !alumno.getId().equals(actual.getId()))
                .findFirst()
                .ifPresent(alumno -> {
                    throw new DuplicateResourceException("Ya existe un alumno con el correo " + email);
                });
    }

    private void copiarDatos(Alumno alumno, AlumnoRequest request, String matricula, String email) {
        alumno.setMatricula(matricula);
        alumno.setNombre(request.nombre().trim());
        alumno.setApellidoPaterno(request.apellidoPaterno().trim());
        alumno.setApellidoMaterno(normalizarTextoOpcional(request.apellidoMaterno()));
        alumno.setEmail(email);
        alumno.setTelefono(normalizarTextoOpcional(request.telefono()));
        alumno.setFechaNacimiento(request.fechaNacimiento());
        alumno.setCarrera(request.carrera().trim());
        alumno.setSemestre(request.semestre());
    }

    private String normalizarMatricula(String matricula) {
        return matricula.trim().toUpperCase();
    }

    private String normalizarEmail(String email) {
        return email.trim().toLowerCase();
    }

    private String normalizarTextoOpcional(String texto) {
        return texto == null || texto.isBlank() ? null : texto.trim();
    }
}
