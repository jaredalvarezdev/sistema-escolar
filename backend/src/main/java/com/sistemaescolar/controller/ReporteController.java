package com.sistemaescolar.controller;

import com.sistemaescolar.dto.PromedioResponse;
import com.sistemaescolar.dto.ReprobadoResponse;
import com.sistemaescolar.service.ReporteService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Reportes de calificaciones: promedios y reprobados (solo consulta).
 */
@RestController
@RequestMapping("/api/reportes")
@RequiredArgsConstructor
public class ReporteController {

    private final ReporteService reporteService;

    // GET /api/reportes/alumnos/{alumnoId}/promedio (el alumno solo puede ver el suyo)
    @GetMapping("/alumnos/{alumnoId}/promedio")
    @PreAuthorize("hasAnyRole('ADMIN','PROFESOR') or (hasRole('ALUMNO') and authentication.principal.alumnoId == #alumnoId)")
    public List<PromedioResponse> promedioPorAlumno(@PathVariable String alumnoId) {
        return reporteService.promedioPorAlumno(alumnoId);
    }

    // GET /api/reportes/grupos/{grupoId}/promedio
    @GetMapping("/grupos/{grupoId}/promedio")
    @PreAuthorize("hasAnyRole('ADMIN','PROFESOR')")
    public PromedioResponse promedioPorGrupo(@PathVariable String grupoId) {
        return reporteService.promedioPorGrupo(grupoId);
    }

    // GET /api/reportes/reprobados
    // GET /api/reportes/reprobados?grupoId=...
    @GetMapping("/reprobados")
    @PreAuthorize("hasAnyRole('ADMIN','PROFESOR')")
    public List<ReprobadoResponse> reprobados(
            @RequestParam(required = false) String grupoId
    ) {
        return reporteService.reprobados(grupoId);
    }
}