using System;
using System.ComponentModel.DataAnnotations;

namespace GestionMedica.Aplication.DTOs;

public class FacturaDTO
{
    public int? Id { get; set; }

    [Required]
    public int ConsultaId { get; set; }

    [Required]
    public int UsuarioId { get; set; }

    [Required]
    public int MetodoPagoId { get; set; }

    [Required]
    [MaxLength(100)]
    public string RazonSocial { get; set; } = string.Empty;

    [Required]
    [MaxLength(20)]
    public string NitCi { get; set; } = string.Empty;

    [Required]
    public decimal MontoSubtotal { get; set; }

    [Required]
    public decimal MontoDescuento { get; set; }

    [Required]
    public decimal MontoTotal { get; set; }

    [Required]
    public DateTime FechaEmision { get; set; }

    [Required]
    [MaxLength(50)]
    public string NroFactura { get; set; } = string.Empty;

    [Required]
    [MaxLength(20)]
    public string Estado { get; set; } = "Pagada";
}