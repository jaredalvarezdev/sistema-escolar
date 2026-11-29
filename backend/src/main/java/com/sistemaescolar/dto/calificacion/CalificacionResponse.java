package com.sistemaescolar.dto.calificacion;

import java.time.LocalDateTime;

public record CalificacionResponse(
        String id,
        String alumnoId,
        String grupoId,
        Integer parcial,
        Double calificacion,
        String comentario,
        LocalDateTime fechaRegistro
) {
}