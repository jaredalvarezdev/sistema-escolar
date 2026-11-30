package com.sistemaescolar.controller;

import com.sistemaescolar.dto.CambioPasswordRequest;
import com.sistemaescolar.dto.PasswordRequest;
import com.sistemaescolar.dto.UsuarioEdicionRequest;
import com.sistemaescolar.dto.UsuarioRequest;
import com.sistemaescolar.dto.UsuarioResponse;
import com.sistemaescolar.model.Usuario;
import com.sistemaescolar.service.UsuarioService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Administración de cuentas (solo ADMIN) y cambio de contraseña propia (cualquier rol).
 */
@RestController
@RequestMapping("/api/usuarios")
@RequiredArgsConstructor
public class UsuarioController {

    private final UsuarioService usuarioService;

    // GET /api/usuarios
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<UsuarioResponse> listar() {
        return usuarioService.listar();
    }

    // POST /api/usuarios → 201 Created
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UsuarioResponse> crear(@Valid @RequestBody UsuarioRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(usuarioService.crear(request));
    }

    // PUT /api/usuarios/{id} → cambia el email de cualquier cuenta
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public UsuarioResponse editar(@PathVariable String id, @Valid @RequestBody UsuarioEdicionRequest request) {
        return usuarioService.editar(id, request);
    }

    // PATCH /api/usuarios/{id}/password → el admin cambia la contraseña de cualquier cuenta
    @PatchMapping("/{id}/password")
    @PreAuthorize("hasRole('ADMIN')")
    public UsuarioResponse cambiarPassword(@PathVariable String id, @Valid @RequestBody PasswordRequest request) {
        return usuarioService.cambiarPassword(id, request.password());
    }

    // PATCH /api/usuarios/me/password → cualquier rol cambia su propia contraseña, 204 No Content
    @PatchMapping("/me/password")
    public ResponseEntity<Void> cambiarMiPassword(@AuthenticationPrincipal Usuario actual,
                                                  @Valid @RequestBody CambioPasswordRequest request) {
        usuarioService.cambiarMiPassword(actual, request);
        return ResponseEntity.noContent().build();
    }

    // PATCH /api/usuarios/{id}/desactivar
    @PatchMapping("/{id}/desactivar")
    @PreAuthorize("hasRole('ADMIN')")
    public UsuarioResponse desactivar(@PathVariable String id, @AuthenticationPrincipal Usuario actual) {
        return usuarioService.desactivar(id, actual);
    }

    // PATCH /api/usuarios/{id}/activar
    @PatchMapping("/{id}/activar")
    @PreAuthorize("hasRole('ADMIN')")
    public UsuarioResponse activar(@PathVariable String id) {
        return usuarioService.activar(id);
    }
}