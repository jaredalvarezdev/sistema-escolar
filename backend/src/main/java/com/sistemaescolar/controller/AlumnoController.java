package com.sistemaescolar.controller;

import com.sistemaescolar.dto.AlumnoRequest;
import com.sistemaescolar.model.Alumno;
import com.sistemaescolar.model.Rol;
import com.sistemaescolar.model.Usuario;
import com.sistemaescolar.service.AlumnoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Endpoints del CRUD de alumnos.
 */
@RestController
@RequestMapping("/api/alumnos")
@RequiredArgsConstructor
public class AlumnoController {

    private final AlumnoService alumnoService;

    // GET /api/alumnos (con ?todas=true incluye los inactivos)
    // GET /api/alumnos?buscar=Juan
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'PROFESOR')")
    public List<Alumno> listar(
            @RequestParam(defaultValue = "false") boolean todas,
            @RequestParam(required = false) String buscar
    ) {
        return alumnoService.listar(todas, buscar);
    }

    // GET /api/alumnos/{id}
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'PROFESOR', 'ALUMNO')")
    public Alumno obtener(
            @PathVariable String id,
            @AuthenticationPrincipal Usuario usuario
    ) {
        if (usuario.getRol() == Rol.ALUMNO && !id.equals(usuario.getAlumnoId())) {
            throw new AccessDeniedException("El alumno solo puede consultar su propia información");
        }
        return alumnoService.obtener(id);
    }

    // POST /api/alumnos -> 201 Created
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Alumno> crear(@Valid @RequestBody AlumnoRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(alumnoService.crear(request));
    }

    // PUT /api/alumnos/{id}
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Alumno actualizar(@PathVariable String id, @Valid @RequestBody AlumnoRequest request) {
        return alumnoService.actualizar(id, request);
    }

    // DELETE /api/alumnos/{id} -> baja lógica, 204 No Content
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> darDeBaja(@PathVariable String id) {
        alumnoService.darDeBaja(id);
        return ResponseEntity.noContent().build();
    }

    // PATCH /api/alumnos/{id}/activar -> reactiva un alumno
    @PatchMapping("/{id}/activar")
    @PreAuthorize("hasRole('ADMIN')")
    public Alumno activar(@PathVariable String id) {
        return alumnoService.activar(id);
    }
}
