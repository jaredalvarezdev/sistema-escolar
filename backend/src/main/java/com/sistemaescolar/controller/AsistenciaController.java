package com.sistemaescolar.controller;

import com.sistemaescolar.dto.AsistenciaRequest;
import com.sistemaescolar.dto.AsistenciaResponse;
import com.sistemaescolar.service.AsistenciaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

/**
 * Asistencias: admin y profesor pasan lista y corrigen; el alumno ve solo las suyas.
 */
@RestController
@RequestMapping("/api/asistencias")
@RequiredArgsConstructor
public class AsistenciaController {

    private final AsistenciaService asistenciaService;

    // GET /api/asistencias?grupoId=...&fecha=AAAA-MM-DD  |  ?alumnoId=...
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','PROFESOR') or (hasRole('ALUMNO') and #alumnoId != null and authentication.principal.alumnoId == #alumnoId)")
    public List<AsistenciaResponse> listar(
            @RequestParam(required = false) String alumnoId,
            @RequestParam(required = false) String grupoId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fecha
    ) {
        return asistenciaService.listar(alumnoId, grupoId, fecha);
    }

    // GET /api/asistencias/{id}
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','PROFESOR')")
    public AsistenciaResponse obtener(@PathVariable String id) {
        return asistenciaService.obtener(id);
    }

    // POST /api/asistencias  { alumnoId, grupoId, fecha, estado, observacion }
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','PROFESOR')")
    public ResponseEntity<AsistenciaResponse> crear(@Valid @RequestBody AsistenciaRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(asistenciaService.crear(request));
    }

    // PUT /api/asistencias/{id}  mismo cuerpo, para corregir
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','PROFESOR')")
    public AsistenciaResponse actualizar(@PathVariable String id, @Valid @RequestBody AsistenciaRequest request) {
        return asistenciaService.actualizar(id, request);
    }
}