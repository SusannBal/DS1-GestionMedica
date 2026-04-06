using System.ComponentModel.DataAnnotations;

namespace GestionMedica.Aplication.DTOs;

public class MedicoEspecialidadDTO
{
    public int? Id { get; set; }

    [Required]
    public int EspecialidadId { get; set; }

    [Required]
    public int PersonalMedicoId { get; set; }
}