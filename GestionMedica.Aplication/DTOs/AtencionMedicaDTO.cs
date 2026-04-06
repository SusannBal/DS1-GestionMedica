using System;
using System.ComponentModel.DataAnnotations;

namespace GestionMedica.Aplication.DTOs;

public class AtencionMedicaDTO
{
    public int? Id { get; set; }

    [Required]
    public int ConsultaId { get; set; }

    [Required]
    public int PersonalMedicoId { get; set; }

    [Required]
    public string Subjetivo { get; set; } = string.Empty;

    [Required]
    public string Objetivo { get; set; } = string.Empty;

    [Required]
    public string Avaluo { get; set; } = string.Empty;

    [Required]
    public string Plan { get; set; } = string.Empty;

    public string? FeDeErratas { get; set; }

    public bool IsLocked { get; set; }

    [Required]
    public DateTime FechaHora { get; set; }

    // Legacy fields for backward compatibility during transition
    public string? MotivoConsulta { get; set; }
    public string? Sintomas { get; set; }
    public string? Tratamiento { get; set; }
}