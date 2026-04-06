using System.ComponentModel.DataAnnotations;

namespace GestionMedica.Aplication.DTOs;

public class MedicamentoDTO
{
    public int? Id { get; set; }

    [Required]
    [MaxLength(100)]
    public string Nombre { get; set; } = string.Empty;

    [Required]
    [MaxLength(50)]
    public string Presentacion { get; set; } = string.Empty;

    [Required]
    public decimal PrecioUnitario { get; set; }

    [Required]
    public int StockMinimo { get; set; }

    public int StockActual { get; set; }
}