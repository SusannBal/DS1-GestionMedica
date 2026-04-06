using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace GestionMedica.Domain.Entities;

[Index(nameof(Ci), IsUnique = true)]
public class Persona
{
    [Key]
    public int Id { get; set; }

    [Required]
    [MaxLength(100)]
    public required string Nombre { get; set; }

    [Required]
    [MaxLength(100)]
    public required string Apellido { get; set; }

    [Required]
    [MaxLength(13)]
    public required string Ci { get; set; }

    [Required]
    public DateOnly FechaNac { get; set; }

    [Required]
    [MaxLength(100)]
    public required string Direccion { get; set; }

    [Required]
    [MaxLength(12)]
    public required string Telefono { get; set; }

    [Required]
    [MaxLength(100)]
    public required string LugarNacimiento { get; set; }

    [MaxLength(100)]
    public string? Email { get; set; }

    [MaxLength(20)]
    public string? Genero { get; set; }

    [MaxLength(100)]
    public string? Ocupacion { get; set; }

    [MaxLength(50)]
    public string? EstadoCivil { get; set; }

    [MaxLength(100)]
    public string? NivelEducativo { get; set; }

    [MaxLength(100)]
    public string? Religion { get; set; }

    public Usuario? Usuario { get; set; }
    public PersonalMedico? PersonalMedico { get; set; }
    public Paciente? Paciente { get; set; }
}