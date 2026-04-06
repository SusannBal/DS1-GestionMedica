using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace GestionMedica.Domain.Entities;

[Index(nameof(ConsultaId), IsUnique = true)]
public class Triaje
{
    [Key]
    public int Id { get; set; }

    [Required]
    public int ConsultaId { get; set; }

    [Required]
    public int PersonalMedicoId { get; set; }

    [Required]
    [MaxLength(50)]
    public required string Presion { get; set; }

    [Required]
    [Column(TypeName = "decimal(5,2)")]
    public decimal Peso { get; set; }

    [Required]
    [Column(TypeName = "decimal(5,2)")]
    public decimal Talla { get; set; }

    [Required]
    [Column(TypeName = "decimal(5,2)")]
    public decimal IMC { get; set; }

    [Required]
    [MaxLength(50)]
    public required string Saturacion { get; set; }

    [Required]
    public int FrecuenciaCardiaca { get; set; }

    [Required]
    [Column(TypeName = "decimal(4,2)")]
    public decimal Temperatura { get; set; }

    [Required]
    [MaxLength(200)]
    public required string Observaciones { get; set; }

    [Required]
    public DateTime FechaHora { get; set; }

    [ForeignKey(nameof(ConsultaId))]
    public Consulta? Consulta { get; set; }

    [ForeignKey(nameof(PersonalMedicoId))]
    public PersonalMedico? PersonalMedico { get; set; }
}