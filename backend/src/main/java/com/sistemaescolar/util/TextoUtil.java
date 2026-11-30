package com.sistemaescolar.util;

/**
 * Limpieza de textos que se repite en varios services.
 */
public final class TextoUtil {

    private TextoUtil() {
        // Solo métodos estáticos, no se crean objetos
    }

    // " Ana@Mail.com " → "ana@mail.com"
    public static String normalizarEmail(String email) {
        return email == null ? null : email.trim().toLowerCase();
    }

    // Matrículas, números de empleado y claves: " mat101 " → "MAT101"
    public static String normalizarClave(String clave) {
        return clave == null ? null : clave.trim().toUpperCase();
    }

    // Campos opcionales: si viene vacío se guarda null
    public static String limpiarOpcional(String texto) {
        return esVacio(texto) ? null : texto.trim();
    }

    // true si es null o solo tiene espacios
    public static boolean esVacio(String texto) {
        return texto == null || texto.isBlank();
    }
}