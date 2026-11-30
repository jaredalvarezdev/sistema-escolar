package com.sistemaescolar.service;

import com.sistemaescolar.dto.CambioPasswordRequest;
import com.sistemaescolar.dto.UsuarioEdicionRequest;
import com.sistemaescolar.dto.UsuarioRequest;
import com.sistemaescolar.dto.UsuarioResponse;
import com.sistemaescolar.exception.BusinessRuleException;
import com.sistemaescolar.exception.DuplicateResourceException;
import com.sistemaescolar.exception.ResourceNotFoundException;
import com.sistemaescolar.model.Alumno;
import com.sistemaescolar.model.Docente;
import com.sistemaescolar.model.Rol;
import com.sistemaescolar.model.Usuario;
import com.sistemaescolar.repository.AlumnoRepository;
import com.sistemaescolar.repository.DocenteRepository;
import com.sistemaescolar.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

import static com.sistemaescolar.util.TextoUtil.esVacio;
import static com.sistemaescolar.util.TextoUtil.normalizarEmail;

/**
 * Administración de cuentas: el admin crea usuarios con su rol, cambia contraseñas y emails,
 * y los desactiva o reactiva. Cada usuario puede cambiar su propia contraseña.
 */
@Service
@RequiredArgsConstructor
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final AlumnoRepository alumnoRepository;
    private final DocenteRepository docenteRepository;
    private final PasswordEncoder passwordEncoder;

    public List<UsuarioResponse> listar() {
        return usuarioRepository.findAll().stream().map(this::aResponse).toList();
    }

    // Según el rol, toma el email del alumno o docente, o el que manda el admin
    public UsuarioResponse crear(UsuarioRequest request) {
        Usuario usuario = switch (request.rol()) {
            case ADMIN -> nuevoAdmin(request);
            case PROFESOR -> nuevoProfesor(request);
            case ALUMNO -> nuevoAlumno(request);
        };

        if (usuarioRepository.existsByEmailIgnoreCase(usuario.getEmail())) {
            throw new DuplicateResourceException("Ya existe una cuenta con el email " + usuario.getEmail());
        }

        usuario.setPassword(passwordEncoder.encode(request.password())); // Se guarda cifrada
        return aResponse(usuarioRepository.save(usuario));
    }

    // El admin cambia la contraseña de cualquier cuenta
    public UsuarioResponse cambiarPassword(String id, String password) {
        Usuario usuario = obtener(id);
        usuario.setPassword(passwordEncoder.encode(password));
        return aResponse(usuarioRepository.save(usuario));
    }

    // Cualquier rol cambia su propia contraseña, 400 si la actual no coincide
    public void cambiarMiPassword(Usuario actual, CambioPasswordRequest request) {
        if (!passwordEncoder.matches(request.passwordActual(), actual.getPassword())) {
            throw new BusinessRuleException("La contraseña actual es incorrecta");
        }
        actual.setPassword(passwordEncoder.encode(request.passwordNueva()));
        usuarioRepository.save(actual);
    }

    // El admin cambia el email de cualquier cuenta y lo mantiene igual en la ficha
    public UsuarioResponse editar(String id, UsuarioEdicionRequest request) {
        Usuario usuario = obtener(id);
        String email = normalizarEmail(request.email()); // Igual que en alumnos y docentes

        if (email.equalsIgnoreCase(usuario.getEmail())) {
            return aResponse(usuario); // Mismo email, no hay cambios
        }
        if (usuarioRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateResourceException("Ya existe una cuenta con el email " + email);
        }

        if (usuario.getAlumnoId() != null) {
            if (alumnoRepository.existsByEmail(email)) {
                throw new DuplicateResourceException("Ya existe un alumno con el email " + email);
            }
            Alumno alumno = alumnoRepository.findById(usuario.getAlumnoId())
                    .orElseThrow(() -> new ResourceNotFoundException("No existe el alumno con id " + usuario.getAlumnoId()));
            alumno.setEmail(email);
            alumnoRepository.save(alumno);
        }
        if (usuario.getDocenteId() != null) {
            if (docenteRepository.existsByEmail(email)) {
                throw new DuplicateResourceException("Ya existe un docente con el email " + email);
            }
            Docente docente = docenteRepository.findById(usuario.getDocenteId())
                    .orElseThrow(() -> new ResourceNotFoundException("No existe el docente con id " + usuario.getDocenteId()));
            docente.setEmail(email);
            docenteRepository.save(docente);
        }

        usuario.setEmail(email);
        return aResponse(usuarioRepository.save(usuario));
    }

    // Copia el email de la ficha del alumno a su cuenta, si tiene
    public void sincronizarEmailAlumno(String alumnoId, String email) {
        sincronizarEmail(usuarioRepository.findByAlumnoId(alumnoId), email);
    }

    // Copia el email de la ficha del docente a su cuenta, si tiene
    public void sincronizarEmailDocente(String docenteId, String email) {
        sincronizarEmail(usuarioRepository.findByDocenteId(docenteId), email);
    }

    // 400 si es su propia cuenta o si ya estaba desactivada
    public UsuarioResponse desactivar(String id, Usuario actual) {
        Usuario usuario = obtener(id);
        if (usuario.getId().equals(actual.getId())) {
            throw new BusinessRuleException("No puedes desactivar tu propia cuenta");
        }
        if (!usuario.isActivo()) {
            throw new BusinessRuleException("La cuenta ya está desactivada");
        }
        usuario.setActivo(false);
        return aResponse(usuarioRepository.save(usuario));
    }

    // 400 si ya estaba activa
    public UsuarioResponse activar(String id) {
        Usuario usuario = obtener(id);
        if (usuario.isActivo()) {
            throw new BusinessRuleException("La cuenta ya está activa");
        }
        usuario.setActivo(true);
        return aResponse(usuarioRepository.save(usuario));
    }

    private Usuario obtener(String id) {
        return usuarioRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("No existe el usuario con id " + id));
    }

    // 409 si otra cuenta ya usa ese email
    private void sincronizarEmail(Optional<Usuario> cuenta, String email) {
        cuenta.ifPresent(usuario -> {
            if (!email.equalsIgnoreCase(usuario.getEmail())) {
                if (usuarioRepository.existsByEmailIgnoreCase(email)) {
                    throw new DuplicateResourceException("Ya existe una cuenta con el correo " + email);
                }
                usuario.setEmail(email);
                usuarioRepository.save(usuario);
            }
        });
    }

    private Usuario nuevoAdmin(UsuarioRequest request) {
        if (esVacio(request.email())) {
            throw new BusinessRuleException("Para un ADMIN el email es obligatorio");
        }
        return Usuario.builder()
                .email(normalizarEmail(request.email()))
                .rol(Rol.ADMIN)
                .build();
    }

    private Usuario nuevoProfesor(UsuarioRequest request) {
        if (esVacio(request.docenteId())) {
            throw new BusinessRuleException("Para un PROFESOR el docenteId es obligatorio");
        }
        Docente docente = docenteRepository.findById(request.docenteId().trim())
                .orElseThrow(() -> new ResourceNotFoundException("No existe el docente con id " + request.docenteId()));
        if (!Boolean.TRUE.equals(docente.getActivo())) {
            throw new BusinessRuleException("El docente está dado de baja");
        }
        if (usuarioRepository.existsByDocenteId(docente.getId())) {
            throw new DuplicateResourceException("Este docente ya tiene una cuenta");
        }
        return Usuario.builder()
                .email(docente.getEmail())
                .rol(Rol.PROFESOR)
                .docenteId(docente.getId())
                .build();
    }

    private Usuario nuevoAlumno(UsuarioRequest request) {
        if (esVacio(request.alumnoId())) {
            throw new BusinessRuleException("Para un ALUMNO el alumnoId es obligatorio");
        }
        Alumno alumno = alumnoRepository.findById(request.alumnoId().trim())
                .orElseThrow(() -> new ResourceNotFoundException("No existe el alumno con id " + request.alumnoId()));
        if (!Boolean.TRUE.equals(alumno.getActivo())) {
            throw new BusinessRuleException("El alumno está dado de baja");
        }
        if (usuarioRepository.existsByAlumnoId(alumno.getId())) {
            throw new DuplicateResourceException("Este alumno ya tiene una cuenta");
        }
        return Usuario.builder()
                .email(alumno.getEmail())
                .rol(Rol.ALUMNO)
                .alumnoId(alumno.getId())
                .build();
    }

    // Nunca regresa la contraseña
    private UsuarioResponse aResponse(Usuario usuario) {
        return new UsuarioResponse(
                usuario.getId(),
                usuario.getEmail(),
                usuario.getRol(),
                usuario.getAlumnoId(),
                usuario.getDocenteId(),
                usuario.isActivo(),
                usuario.getFechaRegistro()
        );
    }
}