package com.sistemaescolar.dto;

import com.sistemaescolar.model.EstadoInscripcion;

import java.time.LocalDate;

public record InscripcionResponse(
        String id,
        String alumnoId,
        String grupoId,
        LocalDate fechaInscripcion,
        EstadoInscripcion estado
) {
}