using System.ComponentModel.DataAnnotations;

namespace GestionMedica.Aplication.DTOs;

public class DiagnosticoAtencionDTO
{
    public int? Id { get; set; }

    [Required]
    public int AtencionMedicaId { get; set; }

    [Required]
    public int DiagnosticoId { get; set; }
}