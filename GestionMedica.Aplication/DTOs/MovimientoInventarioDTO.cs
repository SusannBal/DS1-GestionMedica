using System;
using System.ComponentModel.DataAnnotations;

namespace GestionMedica.Aplication.DTOs;

public class MovimientoInventarioDTO
{
    public int? Id { get; set; }

    [Required]
    public int LoteId { get; set; }

    [Required]
    public int UsuarioId { get; set; }

    [Required]
    [MaxLength(20)]
    public string TipoMovimiento { get; set; } = string.Empty;

    [Required]
    public int Cantidad { get; set; }

    [Required]
    public DateTime FechaHora { get; set; }

    [Required]
    [MaxLength(100)]
    public string Motivo { get; set; } = string.Empty;
}