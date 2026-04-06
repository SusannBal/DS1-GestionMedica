using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Collections.Generic;

namespace GestionMedica.Domain.Entities;

public class Medicamento
{
    [Key]
    public int Id { get; set; }

    [Required]
    [MaxLength(100)]
    public required string Nombre { get; set; }

    [Required]
    [MaxLength(50)]
    public required string Presentacion { get; set; }

    [Required]
    [Column(TypeName = "decimal(10,2)")]
    public decimal PrecioUnitario { get; set; }

    [Required]
    public int StockMinimo { get; set; }

    public ICollection<Lote> Lotes { get; set; } = new List<Lote>();
    public ICollection<DetalleReceta> DetallesRecetas { get; set; } = new List<DetalleReceta>();
    public ICollection<DetalleVentaFarmacia> DetallesVentasFarmacia { get; set; } = new List<DetalleVentaFarmacia>();
}