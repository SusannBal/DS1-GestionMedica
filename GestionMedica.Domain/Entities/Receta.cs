using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Collections.Generic;

namespace GestionMedica.Domain.Entities;

public class Receta
{
    [Key]
    public int Id { get; set; }

    [Required]
    public int AtencionMedicaId { get; set; }

    [Required]
    public DateTime FechaEmision { get; set; }

    [Required]
    [Column(TypeName = "text")]
    public required string IndicacionesGenerales { get; set; }

    [ForeignKey(nameof(AtencionMedicaId))]
    public AtencionMedica? AtencionMedica { get; set; }

    public ICollection<DetalleReceta> DetallesReceta { get; set; } = new List<DetalleReceta>();
}