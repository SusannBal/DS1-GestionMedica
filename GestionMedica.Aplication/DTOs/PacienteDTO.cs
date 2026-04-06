using System.ComponentModel.DataAnnotations;

namespace GestionMedica.Aplication.DTOs;

public class PacienteDTO
{
    public int? Id { get; set; }

    public int PersonaId { get; set; }

    [Required]
    [MaxLength(5)]
    public string TipoSangre { get; set; } = string.Empty;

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

    public PersonaDTO? Persona { get; set; }
}