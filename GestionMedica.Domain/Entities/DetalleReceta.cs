using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace GestionMedica.Domain.Entities;

public class DetalleReceta
{
    [Key]
    public int Id { get; set; }

    [Required]
    public int RecetaId { get; set; }

    [Required]
    public int MedicamentoId { get; set; }

    [Required]
    [MaxLength(100)]
    public required string Dosis { get; set; }

    [Required]
    [MaxLength(50)]
    public required string Duracion { get; set; }

    [Required]
    public int CantidadRecetada { get; set; }

    [ForeignKey(nameof(RecetaId))]
    public Receta? Receta { get; set; }

    [ForeignKey(nameof(MedicamentoId))]
    public Medicamento? Medicamento { get; set; }
}