package com.sistemaescolar.dto.calificacion;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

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

        String comentario
) {
}