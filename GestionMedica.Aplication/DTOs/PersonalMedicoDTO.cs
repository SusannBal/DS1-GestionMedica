using System.ComponentModel.DataAnnotations;

namespace GestionMedica.Aplication.DTOs;

public class PersonalMedicoDTO
{
    public int? Id { get; set; }

    [Required]
    public int PersonaId { get; set; }

    [Required]
    public int AniosExperiencia { get; set; }

    [MaxLength(50)]
    public string? NumeroLicencia { get; set; }

    public string? Horario { get; set; }
}