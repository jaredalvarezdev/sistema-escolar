package com.sistemaescolar.dto;

/**
 * Promedio de calificaciones: de un alumno en un grupo, o de un grupo completo.
 */
public record PromedioResponse(
        String alumnoId,             // Solo en el promedio por alumno
        String matricula,            // Solo en el promedio por alumno
        String nombreAlumno,         // Solo en el promedio por alumno
        String grupoId,
        String claveGrupo,
        Double promedio,             // 2 decimales; null si no hay calificaciones
        Integer totalCalificaciones  // Calificaciones consideradas en el promedio
) {
}