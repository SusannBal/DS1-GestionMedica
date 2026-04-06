using System;
using System.ComponentModel.DataAnnotations;

namespace GestionMedica.Aplication.DTOs;

public class LoteDTO
{
    public int? Id { get; set; }

    [Required]
    public int MedicamentoId { get; set; }

    [Required]
    [MaxLength(50)]
    public string CodigoLote { get; set; } = string.Empty;

    [Required]
    public DateOnly FechaVencimiento { get; set; }

    [Required]
    public int CantidadInicial { get; set; }

    [Required]
    public int StockActual { get; set; }

    [Required]
    public decimal PrecioCompra { get; set; }
}