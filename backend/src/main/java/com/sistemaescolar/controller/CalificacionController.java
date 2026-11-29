package com.sistemaescolar.controller;

import com.sistemaescolar.dto.calificacion.CalificacionRequest;
import com.sistemaescolar.dto.calificacion.CalificacionResponse;
import com.sistemaescolar.service.CalificacionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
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
    public List<CalificacionResponse> listar(
            @RequestParam(required = false) String alumnoId,
            @RequestParam(required = false) String grupoId
    ) {
        return calificacionService.listar(alumnoId, grupoId);
    }

    // GET /api/calificaciones/{id}
    @GetMapping("/{id}")
    public CalificacionResponse obtener(@PathVariable String id) {
        return calificacionService.obtener(id);
    }

    // POST /api/calificaciones
    @PostMapping
    public ResponseEntity<CalificacionResponse> crear(
            @Valid @RequestBody CalificacionRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(calificacionService.crear(request));
    }

    // PUT /api/calificaciones/{id}
    @PutMapping("/{id}")
    public CalificacionResponse actualizar(
            @PathVariable String id,
            @Valid @RequestBody CalificacionRequest request
    ) {
        return calificacionService.actualizar(id, request);
    }

    // DELETE /api/calificaciones/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable String id) {
        calificacionService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}