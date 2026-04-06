using System.ComponentModel.DataAnnotations;

namespace GestionMedica.Aplication.DTOs;

public class DetalleVentaFarmaciaDTO
{
    public int? Id { get; set; }

    [Required]
    public int VentaId { get; set; }

    [Required]
    public int MedicamentoId { get; set; }

    [Required]
    public int Cantidad { get; set; }

    [Required]
    public decimal PrecioUnitario { get; set; }
}