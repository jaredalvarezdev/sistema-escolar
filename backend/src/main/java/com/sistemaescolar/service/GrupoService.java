package com.sistemaescolar.service;

import com.sistemaescolar.dto.GrupoRequest;
import com.sistemaescolar.exception.BusinessRuleException;
import com.sistemaescolar.exception.DuplicateResourceException;
import com.sistemaescolar.exception.ResourceNotFoundException;
import com.sistemaescolar.model.Docente;
import com.sistemaescolar.model.Grupo;
import com.sistemaescolar.model.Horario;
import com.sistemaescolar.model.Materia;
import com.sistemaescolar.repository.DocenteRepository;
import com.sistemaescolar.repository.GrupoRepository;
import com.sistemaescolar.repository.MateriaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalTime;
import java.util.List;

/**
 * Lógica del CRUD de grupos y validación de horarios por docente.
 */
@Service
@RequiredArgsConstructor
public class GrupoService {

    private final GrupoRepository grupoRepository;
    private final MateriaRepository materiaRepository;
    private final DocenteRepository docenteRepository;

    // Activos por defecto; todos si se pide
    public List<Grupo> listar(boolean todos) {
        return todos ? grupoRepository.findAll() : grupoRepository.findByActivoTrue();
    }

    // 404 si no existe
    public Grupo obtener(String id) {
        return grupoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("No existe el grupo con id " + id));
    }

    // 409 si la clave ya existe; 404/400 si la materia o el docente no existen o están de baja; 400 si hay empalmes
    public Grupo crear(GrupoRequest request) {
        String clave = normalizarClave(request.clave());
        validarClave(clave);

        String docenteId = request.docenteId().trim();
        validarReferencias(request.materiaId().trim(), docenteId);

        String periodo = request.periodo().trim();
        List<Horario> horarios = mapearHorarios(request.horarios());

        validarHorarios(null, docenteId, periodo, horarios);

        Grupo grupo = new Grupo();
        copiarDatos(grupo, request, clave, docenteId, periodo, horarios);
        grupo.setActivo(true);
        return grupoRepository.save(grupo);
    }

    // 400 si está dado de baja o hay cruces de horario; 409 si cambia a una clave que ya existe
    public Grupo actualizar(String id, GrupoRequest request) {
        Grupo grupo = obtener(id);
        if (!estaActivo(grupo)) {
            throw new BusinessRuleException("No se puede editar un grupo dado de baja");
        }

        String clave = normalizarClave(request.clave());
        if (!clave.equals(grupo.getClave())) {
            validarClave(clave);
        }

        String docenteId = request.docenteId().trim();
        validarReferencias(request.materiaId().trim(), docenteId);

        String periodo = request.periodo().trim();
        List<Horario> horarios = mapearHorarios(request.horarios());

        validarHorarios(id, docenteId, periodo, horarios);

        copiarDatos(grupo, request, clave, docenteId, periodo, horarios);
        return grupoRepository.save(grupo);
    }

    // Baja lógica; 400 si ya estaba dado de baja
    public void darDeBaja(String id) {
        Grupo grupo = obtener(id);
        if (!estaActivo(grupo)) {
            throw new BusinessRuleException("El grupo ya está dado de baja");
        }
        grupo.setActivo(false);
        grupoRepository.save(grupo);
    }

    // Reactiva un grupo; 400 si ya estaba activo o si sus horarios chocan con otro grupo activo del docente
    public Grupo activar(String id) {
        Grupo grupo = obtener(id);
        if (estaActivo(grupo)) {
            throw new BusinessRuleException("El grupo ya está activo");
        }
        if (grupo.getHorarios() != null && !grupo.getHorarios().isEmpty()) {
            validarHorarios(grupo.getId(), grupo.getDocenteId(), grupo.getPeriodo(), grupo.getHorarios());
        }
        grupo.setActivo(true);
        return grupoRepository.save(grupo);
    }

    // true solo si activo es true; si es false o null, lo toma como inactivo
    private boolean estaActivo(Grupo grupo) {
        return Boolean.TRUE.equals(grupo.getActivo());
    }

    // La materia y el docente deben existir (404) y estar activos (400)
    private void validarReferencias(String materiaId, String docenteId) {
        Materia materia = materiaRepository.findById(materiaId)
                .orElseThrow(() -> new ResourceNotFoundException("No existe la materia con id " + materiaId));
        if (!Boolean.TRUE.equals(materia.getActivo())) {
            throw new BusinessRuleException("La materia " + materia.getClave() + " está dada de baja");
        }

        Docente docente = docenteRepository.findById(docenteId)
                .orElseThrow(() -> new ResourceNotFoundException("No existe el docente con id " + docenteId));
        if (!Boolean.TRUE.equals(docente.getActivo())) {
            throw new BusinessRuleException("El docente " + docente.getNumeroEmpleado() + " está dado de baja");
        }
    }

    // Quita espacios y pasa a mayúsculas: " ldsm703 " → "LDSM703"
    private String normalizarClave(String clave) {
        return clave.trim().toUpperCase();
    }

    private void validarClave(String clave) {
        if (grupoRepository.existsByClave(clave)) {
            throw new DuplicateResourceException("Ya existe un grupo con la clave " + clave);
        }
    }

    private void copiarDatos(
            Grupo grupo,
            GrupoRequest request,
            String clave,
            String docenteId,
            String periodo,
            List<Horario> horarios
    ) {
        grupo.setClave(clave);
        grupo.setMateriaId(request.materiaId().trim());
        grupo.setDocenteId(docenteId);
        grupo.setPeriodo(periodo);
        grupo.setCupoMaximo(request.cupoMaximo());
        grupo.setHorarios(horarios);
    }

    private List<Horario> mapearHorarios(List<GrupoRequest.HorarioRequest> requests) {
        return requests.stream()
                .map(h -> Horario.builder()
                        .dia(h.dia())
                        .horaInicio(h.horaInicio().trim())
                        .horaFin(h.horaFin().trim())
                        .aula(h.aula().trim())
                        .build())
                .toList();
    }

    // Valida que horaInicio < horaFin, sin empalmes internos ni cruces con otros grupos activos del docente
    private void validarHorarios(
            String grupoIdActual,
            String docenteId,
            String periodo,
            List<Horario> horarios
    ) {
        for (int i = 0; i < horarios.size(); i++) {
            Horario actual = horarios.get(i);
            LocalTime inicioA = LocalTime.parse(actual.getHoraInicio());
            LocalTime finA = LocalTime.parse(actual.getHoraFin());

            if (!inicioA.isBefore(finA)) {
                throw new BusinessRuleException("La hora de inicio debe ser menor que la hora de fin");
            }

            // Revisa que no se empalmen dos bloques del mismo grupo en el mismo día
            for (int j = i + 1; j < horarios.size(); j++) {
                Horario otro = horarios.get(j);
                if (actual.getDia() == otro.getDia()) {
                    LocalTime inicioB = LocalTime.parse(otro.getHoraInicio());
                    LocalTime finB = LocalTime.parse(otro.getHoraFin());
                    if (inicioA.isBefore(finB) && finA.isAfter(inicioB)) {
                        throw new BusinessRuleException(
                                "El grupo tiene horarios empalmados el día " + actual.getDia()
                        );
                    }
                }
            }

            // Revisa que el docente no tenga otro grupo activo en ese mismo periodo, día y horario
            List<Grupo> gruposExistentes = grupoRepository
                    .findByDocenteIdAndPeriodoAndHorariosDiaAndActivoTrue(
                            docenteId,
                            periodo,
                            actual.getDia()
                    );

            for (Grupo grupoExistente : gruposExistentes) {
                if (grupoIdActual != null && grupoIdActual.equals(grupoExistente.getId())) {
                    continue;
                }
                if (grupoExistente.getHorarios() == null) {
                    continue;
                }

                for (Horario existente : grupoExistente.getHorarios()) {
                    if (existente.getDia() != actual.getDia()) {
                        continue;
                    }
                    LocalTime inicioExistente = LocalTime.parse(existente.getHoraInicio());
                    LocalTime finExistente = LocalTime.parse(existente.getHoraFin());

                    if (inicioA.isBefore(finExistente) && finA.isAfter(inicioExistente)) {
                        throw new BusinessRuleException(
                                "El docente ya tiene clase en el grupo " + grupoExistente.getClave()
                                        + " el " + existente.getDia()
                                        + " (" + existente.getHoraInicio() + "-" + existente.getHoraFin() + ")"
                        );
                    }
                }
            }
        }
    }
}