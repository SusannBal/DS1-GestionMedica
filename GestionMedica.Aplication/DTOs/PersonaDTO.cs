using System;
using System.ComponentModel.DataAnnotations;

namespace GestionMedica.Aplication.DTOs;

public class PersonaDTO
{
    public int? Id { get; set; }

    [Required]
    [MaxLength(100)]
    public string Nombre { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    public string Apellido { get; set; } = string.Empty;

    [Required]
    [MaxLength(13)]
    public string Ci { get; set; } = string.Empty;

    [Required]
    public DateOnly FechaNac { get; set; }

    [Required]
    [MaxLength(100)]
    public string Direccion { get; set; } = string.Empty;

    [Required]
    [MaxLength(12)]
    public string Telefono { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    public string LugarNacimiento { get; set; } = string.Empty;

    public string? Email { get; set; }
    public string? Genero { get; set; }
    public string? Ocupacion { get; set; }
    public string? EstadoCivil { get; set; }
    public string? NivelEducativo { get; set; }
    public string? Religion { get; set; }
}