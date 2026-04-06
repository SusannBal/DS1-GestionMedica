using System;
using System.ComponentModel.DataAnnotations;

namespace GestionMedica.Aplication.DTOs;

public class RecetaDTO
{
    public int? Id { get; set; }

    [Required]
    public int AtencionMedicaId { get; set; }

    [Required]
    public DateTime FechaEmision { get; set; }

    [Required]
    public string IndicacionesGenerales { get; set; } = string.Empty;
}