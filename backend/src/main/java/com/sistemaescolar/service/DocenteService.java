package com.sistemaescolar.service;

import com.sistemaescolar.dto.DocenteRequest;
import com.sistemaescolar.exception.BusinessRuleException;
import com.sistemaescolar.exception.DuplicateResourceException;
import com.sistemaescolar.exception.ResourceNotFoundException;
import com.sistemaescolar.model.Docente;
import com.sistemaescolar.repository.DocenteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * Lógica del CRUD de docentes.
 */
@Service
@RequiredArgsConstructor
public class DocenteService {

    private final DocenteRepository docenteRepository;

    // Activos por defecto; todos si se pide
    public List<Docente> listar(boolean todos) {
        return todos ? docenteRepository.findAll() : docenteRepository.findByActivoTrue();
    }

    // 404 si no existe
    public Docente obtener(String id) {
        return docenteRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("No existe el docente con id " + id));
    }

    // 409 si el número de empleado o el correo ya existen
    public Docente crear(DocenteRequest request) {
        String numeroEmpleado = normalizarNumeroEmpleado(request.numeroEmpleado());
        String email = normalizarEmail(request.email());

        validarNumeroEmpleado(numeroEmpleado);
        validarEmail(email);

        Docente docente = new Docente();
        copiarDatos(docente, request, numeroEmpleado, email);
        docente.setActivo(true);
        return docenteRepository.save(docente);
    }

    // 400 si está dado de baja; 409 si cambia a un número de empleado o correo que ya existe
    public Docente actualizar(String id, DocenteRequest request) {
        Docente docente = obtener(id);
        if (!estaActivo(docente)) {
            throw new BusinessRuleException("No se puede editar un docente dado de baja");
        }

        String numeroEmpleado = normalizarNumeroEmpleado(request.numeroEmpleado());
        if (!numeroEmpleado.equals(docente.getNumeroEmpleado())) {
            validarNumeroEmpleado(numeroEmpleado);
        }

        String email = normalizarEmail(request.email());
        if (!email.equals(docente.getEmail())) {
            validarEmail(email);
        }

        copiarDatos(docente, request, numeroEmpleado, email);
        return docenteRepository.save(docente);
    }

    // Baja lógica; 400 si ya estaba dado de baja
    public void darDeBaja(String id) {
        Docente docente = obtener(id);
        if (!estaActivo(docente)) {
            throw new BusinessRuleException("El docente ya está dado de baja");
        }
        docente.setActivo(false);
        docenteRepository.save(docente);
    }

    // Reactiva un docente; 400 si ya estaba activo
    public Docente activar(String id) {
        Docente docente = obtener(id);
        if (estaActivo(docente)) {
            throw new BusinessRuleException("El docente ya está activo");
        }
        docente.setActivo(true);
        return docenteRepository.save(docente);
    }

    // true solo si activo es true; si es false o null, lo toma como inactivo
    private boolean estaActivo(Docente docente) {
        return Boolean.TRUE.equals(docente.getActivo());
    }

    // Quita espacios y pasa a mayúsculas: " doc01 " → "DOC01"
    private String normalizarNumeroEmpleado(String numeroEmpleado) {
        return numeroEmpleado.trim().toUpperCase();
    }

    // Quita espacios y pasa a minúsculas para evitar duplicados por mayúsculas
    private String normalizarEmail(String email) {
        return email.trim().toLowerCase();
    }

    // Limpia campos opcionales; devuelve null si vienen vacíos
    private String limpiarOpcional(String valor) {
        return (valor == null || valor.isBlank()) ? null : valor.trim();
    }

    private void validarNumeroEmpleado(String numeroEmpleado) {
        if (docenteRepository.existsByNumeroEmpleado(numeroEmpleado)) {
            throw new DuplicateResourceException("Ya existe un docente con el número de empleado " + numeroEmpleado);
        }
    }

    private void validarEmail(String email) {
        if (docenteRepository.existsByEmail(email)) {
            throw new DuplicateResourceException("Ya existe un docente con el correo " + email);
        }
    }

    private void copiarDatos(Docente docente, DocenteRequest request, String numeroEmpleado, String email) {
        docente.setNumeroEmpleado(numeroEmpleado);
        docente.setNombre(request.nombre().trim());
        docente.setApellidoPaterno(request.apellidoPaterno().trim());
        docente.setApellidoMaterno(limpiarOpcional(request.apellidoMaterno()));
        docente.setEmail(email);
        docente.setTelefono(limpiarOpcional(request.telefono()));
        docente.setEspecialidad(request.especialidad().trim());
    }
}