using System.ComponentModel.DataAnnotations;
using System.Collections.Generic;

namespace GestionMedica.Domain.Entities;

public class Diagnostico
{
    [Key]
    public int Id { get; set; }

    [Required]
    [MaxLength(250)]
    public required string Descripcion { get; set; }

    public ICollection<DiagnosticoAtencion> DiagnosticosAtencion { get; set; } = new List<DiagnosticoAtencion>();
}