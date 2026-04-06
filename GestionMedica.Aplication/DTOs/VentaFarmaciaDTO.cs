using System;
using System.ComponentModel.DataAnnotations;

namespace GestionMedica.Aplication.DTOs;

public class VentaFarmaciaDTO
{
    public int? Id { get; set; }

    [Required]
    public int UsuarioId { get; set; }

    [Required]
    public int MetodoPagoId { get; set; }

    public int? RecetaId { get; set; }
    public int? PersonalMedicoId { get; set; }

    [Required]
    public DateTime FechaVenta { get; set; }

    [Required]
    public decimal Total { get; set; }

    [Required]
    public string Estado { get; set; } = "Completada";
}