using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace GestionMedica.Domain.Entities;

[Index(nameof(ConsultaId), IsUnique = true)]
public class Factura
{
    [Key]
    public int Id { get; set; }

    [Required]
    public int ConsultaId { get; set; }

    [Required]
    public int UsuarioId { get; set; }

    [Required]
    public int MetodoPagoId { get; set; }

    [Required]
    [MaxLength(100)]
    public required string RazonSocial { get; set; }

    [Required]
    [MaxLength(20)]
    public required string NitCi { get; set; }

    [Required]
    [Column(TypeName = "decimal(10,2)")]
    public decimal MontoSubtotal { get; set; }

    [Required]
    [Column(TypeName = "decimal(10,2)")]
    public decimal MontoDescuento { get; set; }

    [Required]
    [Column(TypeName = "decimal(10,2)")]
    public decimal MontoTotal { get; set; }

    [Required]
    public DateTime FechaEmision { get; set; }

    [Required]
    [MaxLength(50)]
    public required string NroFactura { get; set; }

    [Required]
    [MaxLength(20)]
    public required string Estado { get; set; }

    [ForeignKey(nameof(ConsultaId))]
    public Consulta? Consulta { get; set; }

    [ForeignKey(nameof(UsuarioId))]
    public Usuario? Usuario { get; set; }

    [ForeignKey(nameof(MetodoPagoId))]
    public MetodoPago? MetodoPago { get; set; }
}