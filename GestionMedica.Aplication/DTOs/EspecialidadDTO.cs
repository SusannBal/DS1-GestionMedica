using System.ComponentModel.DataAnnotations;

namespace GestionMedica.Aplication.DTOs;

public class EspecialidadDTO
{
    public int? Id { get; set; }

    [Required]
    [MaxLength(50)]
    public string Nombre { get; set; } = string.Empty;

    [MaxLength(255)]
    public string? Descripcion { get; set; }

    [Required]
    public decimal TarifaBase { get; set; }

    [Required]
    public int DuracionCita { get; set; } = 15;
}