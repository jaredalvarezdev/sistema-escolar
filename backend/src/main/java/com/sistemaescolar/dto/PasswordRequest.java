package com.sistemaescolar.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

// Nueva contraseña que asigna el admin
public record PasswordRequest(
        @NotBlank(message = "La contraseña es obligatoria")
        @Size(min = 8, max = 50, message = "La contraseña debe tener entre 8 y 50 caracteres")
        String password
) {}