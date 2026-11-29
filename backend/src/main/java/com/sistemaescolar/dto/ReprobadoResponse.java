package com.sistemaescolar.dto;

/**
 * Alumno inscrito con promedio menor a 6 en un grupo.
 */
public record ReprobadoResponse(
        String alumnoId,
        String matricula,
        String nombreAlumno,
        String grupoId,
        String claveGrupo,
        Double promedio,
        Integer totalCalificaciones  // Parciales registrados (1 a 3)
) {
}