package com.sistemaescolar.dto;

import com.sistemaescolar.model.Rol;

import java.time.LocalDateTime;

/**
 * Datos de una cuenta, sin la contraseña.
 */
public record UsuarioResponse(
        String id,
        String email,
        Rol rol,
        String alumnoId,
        String docenteId,
        boolean activo,
        LocalDateTime fechaRegistro
) {
}