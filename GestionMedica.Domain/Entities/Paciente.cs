using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;

namespace GestionMedica.Domain.Entities;

[Index(nameof(PersonaId), IsUnique = true)]
public class Paciente
{
    [Key]
    public int Id { get; set; }

    [Required]
    public int PersonaId { get; set; }

    [Required]
    [MaxLength(5)]
    public required string TipoSangre { get; set; }

    [MaxLength(500)]
    public string? Alergias { get; set; }

    [MaxLength(1000)]
    public string? Antecedentes { get; set; }

    [MaxLength(100)]
    public string? ContactoEmergenciaNombre { get; set; }

    [MaxLength(20)]
    public string? ContactoEmergenciaTelefono { get; set; }

    [MaxLength(200)]
    public string? HabitosToxicos { get; set; }

    public DateTime FechaRegistro { get; set; } = DateTime.Now;

    [ForeignKey(nameof(PersonaId))]
    public Persona? Persona { get; set; }

    public ICollection<Consulta> Consultas { get; set; } = new List<Consulta>();
}