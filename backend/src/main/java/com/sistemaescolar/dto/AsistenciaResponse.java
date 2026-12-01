package com.sistemaescolar.dto;

import com.sistemaescolar.model.EstadoAsistencia;

import java.time.LocalDate;

public record AsistenciaResponse(
        String id,
        String alumnoId,
        String grupoId,
        LocalDate fecha,
        EstadoAsistencia estado,
        String observacion
) {
}