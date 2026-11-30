package com.sistemaescolar.controller;

import com.sistemaescolar.dto.GrupoRequest;
import com.sistemaescolar.model.Grupo;
import com.sistemaescolar.service.GrupoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Endpoints del CRUD de grupos.
 * Consultar: cualquier usuario con sesión. Crear, editar, dar de baja y reactivar: solo ADMIN.
 */
@RestController
@RequestMapping("/api/grupos")
@RequiredArgsConstructor
public class GrupoController {

    private final GrupoService grupoService;

    // GET /api/grupos  (con ?todos=true incluye los inactivos)
    @GetMapping
    public List<Grupo> listar(@RequestParam(defaultValue = "false") boolean todos) {
        return grupoService.listar(todos);
    }

    // GET /api/grupos/{id}
    @GetMapping("/{id}")
    public Grupo obtener(@PathVariable String id) {
        return grupoService.obtener(id);
    }

    // POST /api/grupos → 201 Created
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Grupo> crear(@Valid @RequestBody GrupoRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(grupoService.crear(request));
    }

    // PUT /api/grupos/{id}
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Grupo actualizar(@PathVariable String id, @Valid @RequestBody GrupoRequest request) {
        return grupoService.actualizar(id, request);
    }

    // DELETE /api/grupos/{id} → baja lógica, 204 No Content
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> darDeBaja(@PathVariable String id) {
        grupoService.darDeBaja(id);
        return ResponseEntity.noContent().build();
    }

    // PATCH /api/grupos/{id}/activar → reactiva un grupo dado de baja
    @PatchMapping("/{id}/activar")
    @PreAuthorize("hasRole('ADMIN')")
    public Grupo activar(@PathVariable String id) {
        return grupoService.activar(id);
    }
}