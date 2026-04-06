using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace GestionMedica.Domain.Entities;

public class DiagnosticoAtencion
{
    [Key]
    public int Id { get; set; }

    [Required]
    public int AtencionMedicaId { get; set; }

    [Required]
    public int DiagnosticoId { get; set; }

    [ForeignKey(nameof(AtencionMedicaId))]
    public AtencionMedica? AtencionMedica { get; set; }

    [ForeignKey(nameof(DiagnosticoId))]
    public Diagnostico? Diagnostico { get; set; }
}