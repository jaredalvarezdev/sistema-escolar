package com.sistemaescolar.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

// Nuevo email de la cuenta
public record UsuarioEdicionRequest(
        @NotBlank(message = "El email es obligatorio")
        @Email(message = "El email no es válido")
        @Size(max = 120, message = "El email no debe pasar de 120 caracteres")
        String email
) {}