package com.sistemaescolar.dto;

import jakarta.validation.constraints.*;

public record CalificacionRequest(

        @NotBlank(message = "El alumnoId es obligatorio")
        String alumnoId,

        @NotBlank(message = "El grupoId es obligatorio")
        String grupoId,

        @NotNull(message = "El parcial es obligatorio")
        @Min(value = 1, message = "El parcial debe ser de 1 a 3")
        @Max(value = 3, message = "El parcial debe ser de 1 a 3")
        Integer parcial,

        @NotNull(message = "La calificacion es obligatoria")
        @DecimalMin(value = "0.0", message = "La calificacion debe ser de 0 a 10")
        @DecimalMax(value = "10.0", message = "La calificacion debe ser de 0 a 10")
        Double calificacion,

        @Size(max = 255, message = "El comentario no puede pasar de 255 caracteres")
        String comentario
) {
}