using System.ComponentModel.DataAnnotations;

namespace GestionMedica.Aplication.DTOs;

public class DetalleRecetaDTO
{
    public int? Id { get; set; }

    [Required]
    public int RecetaId { get; set; }

    [Required]
    public int MedicamentoId { get; set; }

    [Required]
    [MaxLength(100)]
    public string Dosis { get; set; } = string.Empty;

    [Required]
    [MaxLength(50)]
    public string Duracion { get; set; } = string.Empty;

    [Required]
    public int CantidadRecetada { get; set; }
}