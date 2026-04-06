using System;
using System.ComponentModel.DataAnnotations;

namespace GestionMedica.Aplication.DTOs;

public class TriajeDTO
{
    public int? Id { get; set; }

    [Required]
    public int ConsultaId { get; set; }

    public int? PacienteId { get; set; }

    [Required]
    public int PersonalMedicoId { get; set; }

    [Required]
    [MaxLength(50)]
    public string Presion { get; set; } = string.Empty;

    [Required]
    public decimal Peso { get; set; }

    [Required]
    public decimal Talla { get; set; }

    [Required]
    public decimal IMC { get; set; }

    [Required]
    [MaxLength(50)]
    public string Saturacion { get; set; } = string.Empty;

    [Required]
    public int FrecuenciaCardiaca { get; set; }

    [Required]
    public decimal Temperatura { get; set; }

    [Required]
    [MaxLength(200)]
    public string Observaciones { get; set; } = string.Empty;

    [Required]
    public DateTime FechaHora { get; set; }
}