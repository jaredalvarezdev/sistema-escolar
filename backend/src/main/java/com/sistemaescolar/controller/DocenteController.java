package com.sistemaescolar.controller;

import com.sistemaescolar.dto.DocenteRequest;
import com.sistemaescolar.model.Docente;
import com.sistemaescolar.service.DocenteService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Endpoints del CRUD de docentes.
 * Consultar: cualquier usuario con sesión. Crear, editar, dar de baja y reactivar: solo ADMIN.
 */
@RestController
@RequestMapping("/api/docentes")
@RequiredArgsConstructor
public class DocenteController {

    private final DocenteService docenteService;

    // GET /api/docentes  (con ?todas=true incluye los inactivos)
    @GetMapping
    public List<Docente> listar(@RequestParam(defaultValue = "false") boolean todas) {
        return docenteService.listar(todas);
    }

    // GET /api/docentes/{id}
    @GetMapping("/{id}")
    public Docente obtener(@PathVariable String id) {
        return docenteService.obtener(id);
    }

    // POST /api/docentes → 201 Created
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Docente> crear(@Valid @RequestBody DocenteRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(docenteService.crear(request));
    }

    // PUT /api/docentes/{id}
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Docente actualizar(@PathVariable String id, @Valid @RequestBody DocenteRequest request) {
        return docenteService.actualizar(id, request);
    }

    // DELETE /api/docentes/{id} → baja lógica, 204 No Content
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> darDeBaja(@PathVariable String id) {
        docenteService.darDeBaja(id);
        return ResponseEntity.noContent().build();
    }

    // PATCH /api/docentes/{id}/activar → reactiva un docente dado de baja
    @PatchMapping("/{id}/activar")
    @PreAuthorize("hasRole('ADMIN')")
    public Docente activar(@PathVariable String id) {
        return docenteService.activar(id);
    }
}