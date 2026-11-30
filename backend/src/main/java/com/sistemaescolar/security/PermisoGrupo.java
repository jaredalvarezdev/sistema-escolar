package com.sistemaescolar.security;

import com.sistemaescolar.exception.ResourceNotFoundException;
import com.sistemaescolar.model.Grupo;
import com.sistemaescolar.model.Rol;
import com.sistemaescolar.model.Usuario;
import com.sistemaescolar.repository.GrupoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.util.Objects;

/**
 * Revisa que un profesor solo modifique los grupos que tiene asignados.
 * El admin puede modificar cualquier grupo.
 */
@Component
@RequiredArgsConstructor
public class PermisoGrupo {

    private final GrupoRepository grupoRepository;

    // 403 si quien llama es profesor y el grupo es de otro docente; 404 si el grupo no existe
    public void validarDocenteDelGrupo(String grupoId) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof Usuario usuario)) {
            throw new AccessDeniedException("Debes iniciar sesión");
        }

        if (usuario.getRol() != Rol.PROFESOR) {
            return;
        }

        Grupo grupo = grupoRepository.findById(grupoId)
                .orElseThrow(() -> new ResourceNotFoundException("No existe el grupo con id " + grupoId));

        if (!Objects.equals(grupo.getDocenteId(), usuario.getDocenteId())) {
            throw new AccessDeniedException("No puedes modificar un grupo que no tienes asignado");
        }
    }
}