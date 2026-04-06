using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;

namespace GestionMedica.Domain.Entities;

[Index(nameof(ConsultaId), IsUnique = true)]
public class AtencionMedica
{
    [Key]
    public int Id { get; set; }

    [Required]
    public int ConsultaId { get; set; }

    [Required]
    public int PersonalMedicoId { get; set; }

    // SOAP Fields
    [Required]
    [Column(TypeName = "text")]
    public string Subjetivo { get; set; } = string.Empty;

    [Required]
    [Column(TypeName = "text")]
    public string Objetivo { get; set; } = string.Empty;

    [Required]
    [Column(TypeName = "text")]
    public string Avaluo { get; set; } = string.Empty;

    [Required]
    [Column(TypeName = "text")]
    public string Plan { get; set; } = string.Empty;

    [Column(TypeName = "text")]
    public string? FeDeErratas { get; set; }

    public bool IsLocked { get; set; } = false;

    [Required]
    public DateTime FechaHora { get; set; }

    [ForeignKey(nameof(ConsultaId))]
    public Consulta? Consulta { get; set; }

    [ForeignKey(nameof(PersonalMedicoId))]
    public PersonalMedico? PersonalMedico { get; set; }

    public ICollection<DiagnosticoAtencion> DiagnosticosAtencion { get; set; } = new List<DiagnosticoAtencion>();
    public ICollection<Receta> Recetas { get; set; } = new List<Receta>();

    // Compatibility properties (legacy mapping or just in case)
    [NotMapped]
    public string MotivoConsulta { get => Subjetivo; set => Subjetivo = value; }
    [NotMapped]
    public string Sintomas { get => Subjetivo; set => Subjetivo = value; }
    [NotMapped]
    public string Tratamiento { get => Plan; set => Plan = value; }
}