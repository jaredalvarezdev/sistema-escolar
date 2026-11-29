package com.sistemaescolar.security;

import com.sistemaescolar.model.Usuario;
import com.sistemaescolar.repository.UsuarioRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

/**
 * Lee el token de cada petición y, si es válido, identifica al usuario y su rol.
 * Lo crea SecurityConfig (sin @Component para que no se registre dos veces).
 */
@RequiredArgsConstructor
public class JwtAuthFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final UsuarioRepository usuarioRepository;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {
        String header = request.getHeader("Authorization");

        // El token llega como: Authorization: Bearer eyJhbGci...
        if (header != null && header.startsWith("Bearer ")) {
            String token = header.substring(7);

            if (jwtService.esValido(token)) {
                // Se busca en Mongo para usar el rol actual y respetar si la cuenta se desactivó
                usuarioRepository.findByEmailIgnoreCase(jwtService.obtenerEmail(token))
                        .filter(Usuario::isActivo)
                        .ifPresent(usuario -> {
                            var auth = new UsernamePasswordAuthenticationToken(
                                    usuario, null,
                                    List.of(new SimpleGrantedAuthority("ROLE_" + usuario.getRol().name())));
                            SecurityContextHolder.getContext().setAuthentication(auth);
                        });
            }
        }

        chain.doFilter(request, response);
    }
}