package com.sistemaescolar.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

/**
 * Datos que se reciben para crear o actualizar un alumno.
 */
public record AlumnoRequest(

        @NotBlank(message = "La matrícula es obligatoria")
        @Size(max = 20, message = "La matrícula no puede superar 20 caracteres")
        String matricula,

        @NotBlank(message = "El nombre es obligatorio")
        @Size(max = 100, message = "El nombre no puede superar 100 caracteres")
        String nombre,

        @NotBlank(message = "El apellido paterno es obligatorio")
        @Size(max = 100, message = "El apellido paterno no puede superar 100 caracteres")
        String apellidoPaterno,

        @Size(max = 100, message = "El apellido materno no puede superar 100 caracteres")
        String apellidoMaterno,

        @NotBlank(message = "El correo es obligatorio")
        @Email(message = "El correo no tiene un formato válido")
        @Size(max = 150, message = "El correo no puede superar 150 caracteres")
        String email,

        @Pattern(regexp = "^$|^\\d{10}$", message = "El teléfono debe contener 10 dígitos")
        String telefono,

        @NotNull(message = "La fecha de nacimiento es obligatoria")
        @Past(message = "La fecha de nacimiento debe estar en el pasado")
        LocalDate fechaNacimiento,

        @NotBlank(message = "La carrera es obligatoria")
        @Size(max = 100, message = "La carrera no puede superar 100 caracteres")
        String carrera,

        @NotNull(message = "El semestre es obligatorio")
        @Min(value = 1, message = "El semestre mínimo es 1")
        @Max(value = 12, message = "El semestre máximo es 12")
        Integer semestre
) {
}
