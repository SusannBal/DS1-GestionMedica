using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace GestionMedica.Domain.Entities;

public class MovimientoInventario
{
    [Key]
    public int Id { get; set; }

    [Required]
    public int LoteId { get; set; }

    [Required]
    public int UsuarioId { get; set; }

    [Required]
    [MaxLength(20)]
    public required string TipoMovimiento { get; set; }

    [Required]
    public int Cantidad { get; set; }

    [Required]
    public DateTime FechaHora { get; set; }

    [Required]
    [MaxLength(100)]
    public required string Motivo { get; set; }

    [ForeignKey(nameof(LoteId))]
    public Lote? Lote { get; set; }

    [ForeignKey(nameof(UsuarioId))]
    public Usuario? Usuario { get; set; }
}