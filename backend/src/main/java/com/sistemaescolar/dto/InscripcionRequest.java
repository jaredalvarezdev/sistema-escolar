package com.sistemaescolar.dto;

import jakarta.validation.constraints.NotBlank;

/**
 * Datos para inscribir a un alumno en un grupo.
 */
public record InscripcionRequest(

        @NotBlank(message = "El alumnoId es obligatorio")
        String alumnoId,

        @NotBlank(message = "El grupoId es obligatorio")
        String grupoId
) {
}