package com.sistemaescolar.dto;

import com.sistemaescolar.model.Rol;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Datos para que el admin cree una cuenta y le asigne un rol.
 */
public record UsuarioRequest(
        @NotNull(message = "El rol es obligatorio")
        Rol rol,

        @Email(message = "El email no es válido")
        @Size(max = 120, message = "Máximo 120 caracteres")
        String email,       // Solo para ADMIN

        String alumnoId,    // Solo para ALUMNO
        String docenteId,   // Solo para PROFESOR

        @NotBlank(message = "La contraseña es obligatoria")
        @Size(min = 8, max = 50, message = "La contraseña debe tener entre 8 y 50 caracteres")
        String password
) {
}