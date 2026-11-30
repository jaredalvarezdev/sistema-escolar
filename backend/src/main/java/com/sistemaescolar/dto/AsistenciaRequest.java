package com.sistemaescolar.dto;

import com.sistemaescolar.model.EstadoAsistencia;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

/**
 * Datos para registrar o corregir la asistencia de un alumno en un día.
 */
public record AsistenciaRequest(

        @NotBlank(message = "El alumnoId es obligatorio")
        String alumnoId,

        @NotBlank(message = "El grupoId es obligatorio")
        String grupoId,

        @NotNull(message = "La fecha es obligatoria")
        @PastOrPresent(message = "No se puede registrar asistencia en una fecha futura")
        LocalDate fecha,

        @NotNull(message = "El estado es obligatorio")
        EstadoAsistencia estado, // PRESENTE, FALTA, RETARDO o JUSTIFICADA

        @Size(max = 255, message = "La observacion no puede pasar de 255 caracteres")
        String observacion // Opcional
) {
}