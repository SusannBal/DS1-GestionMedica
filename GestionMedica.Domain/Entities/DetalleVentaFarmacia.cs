using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace GestionMedica.Domain.Entities;

public class DetalleVentaFarmacia
{
    [Key]
    public int Id { get; set; }

    [Required]
    public int VentaId { get; set; }

    [Required]
    public int MedicamentoId { get; set; }

    [Required]
    public int Cantidad { get; set; }

    [Required]
    [Column(TypeName = "decimal(10,2)")]
    public decimal PrecioUnitario { get; set; }

    [ForeignKey(nameof(VentaId))]
    public VentaFarmacia? VentaFarmacia { get; set; }

    [ForeignKey(nameof(MedicamentoId))]
    public Medicamento? Medicamento { get; set; }
}