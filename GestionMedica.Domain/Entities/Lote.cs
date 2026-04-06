using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Collections.Generic;

namespace GestionMedica.Domain.Entities;

public class Lote
{
    [Key]
    public int Id { get; set; }

    [Required]
    public int MedicamentoId { get; set; }

    [Required]
    [MaxLength(50)]
    public required string CodigoLote { get; set; }

    [Required]
    public DateOnly FechaVencimiento { get; set; }

    [Required]
    public int CantidadInicial { get; set; }

    [Required]
    public int StockActual { get; set; }

    [Required]
    [Column(TypeName = "decimal(10,2)")]
    public decimal PrecioCompra { get; set; }

    [ForeignKey(nameof(MedicamentoId))]
    public Medicamento? Medicamento { get; set; }

    public ICollection<MovimientoInventario> MovimientosInventario { get; set; } = new List<MovimientoInventario>();
}