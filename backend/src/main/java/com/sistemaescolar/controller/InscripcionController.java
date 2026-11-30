package com.sistemaescolar.controller;

import com.sistemaescolar.dto.InscripcionRequest;
import com.sistemaescolar.dto.InscripcionResponse;
import com.sistemaescolar.service.InscripcionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Inscripciones: el admin inscribe y da de baja; el profesor consulta
 * (para pasar lista y capturar calificaciones); el alumno ve solo las suyas.
 */
@RestController
@RequestMapping("/api/inscripciones")
@RequiredArgsConstructor
public class InscripcionController {

    private final InscripcionService inscripcionService;

    // GET /api/inscripciones?grupoId=...  |  ?alumnoId=...
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','PROFESOR') or (hasRole('ALUMNO') and #alumnoId != null and authentication.principal.alumnoId == #alumnoId)")
    public List<InscripcionResponse> listar(
            @RequestParam(required = false) String alumnoId,
            @RequestParam(required = false) String grupoId
    ) {
        return inscripcionService.listar(alumnoId, grupoId);
    }

    // GET /api/inscripciones/{id}
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','PROFESOR')")
    public InscripcionResponse obtener(@PathVariable String id) {
        return inscripcionService.obtener(id);
    }

    // POST /api/inscripciones  { alumnoId, grupoId }
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<InscripcionResponse> inscribir(@Valid @RequestBody InscripcionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(inscripcionService.inscribir(request));
    }

    // PATCH /api/inscripciones/{id}/baja
    @PatchMapping("/{id}/baja")
    @PreAuthorize("hasRole('ADMIN')")
    public InscripcionResponse darDeBaja(@PathVariable String id) {
        return inscripcionService.darDeBaja(id);
    }
}