using System;
using System.ComponentModel.DataAnnotations;

namespace GestionMedica.Aplication.DTOs;

public class ConsultaDTO
{
    public int? Id { get; set; }

    [Required]
    public int PacienteId { get; set; }

    [Required]
    public int PersonalMedicoId { get; set; }

    [Required]
    public int UsuarioId { get; set; }

    [Required]
    public DateTime FechaHora { get; set; }

    [Required]
    [MaxLength(50)]
    public string Estado { get; set; } = string.Empty;

    [Required]
    public decimal Precio { get; set; }

    public string? Subjetivo { get; set; }
    public string? Objetivo { get; set; }
    public string? Analisis { get; set; }
    public string? Plan { get; set; }
    
    public string? EspecialidadDerivacion { get; set; }
    public string? MotivoDerivacion { get; set; }
    
    public string? Imagenes { get; set; } // JSON string array
}