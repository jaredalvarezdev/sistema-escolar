package com.sistemaescolar.controller;

import com.sistemaescolar.dto.CalificacionRequest;
import com.sistemaescolar.dto.CalificacionResponse;
import com.sistemaescolar.service.CalificacionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/calificaciones")
@RequiredArgsConstructor
public class CalificacionController {

    private final CalificacionService calificacionService;

    // GET /api/calificaciones
    // GET /api/calificaciones?alumnoId=...&grupoId=...
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','PROFESOR') or (hasRole('ALUMNO') and #alumnoId != null and authentication.principal.alumnoId == #alumnoId)")
    public List<CalificacionResponse> listar(
            @RequestParam(required = false) String alumnoId,
            @RequestParam(required = false) String grupoId
    ) {
        return calificacionService.listar(alumnoId, grupoId);
    }

    // GET /api/calificaciones/{id}
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','PROFESOR')")
    public CalificacionResponse obtener(@PathVariable String id) {
        return calificacionService.obtener(id);
    }

    // POST /api/calificaciones
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','PROFESOR')")
    public ResponseEntity<CalificacionResponse> crear(
            @Valid @RequestBody CalificacionRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(calificacionService.crear(request));
    }

    // PUT /api/calificaciones/{id}
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','PROFESOR')")
    public CalificacionResponse actualizar(
            @PathVariable String id,
            @Valid @RequestBody CalificacionRequest request
    ) {
        return calificacionService.actualizar(id, request);
    }
}