using System.ComponentModel.DataAnnotations;
using System.Collections.Generic;

namespace GestionMedica.Domain.Entities;

public class Especialidad
{
    [Key]
    public int Id { get; set; }

    [Required]
    [MaxLength(50)]
    public required string Nombre { get; set; }

    [MaxLength(255)]
    public string? Descripcion { get; set; }

    [Required]
    public decimal TarifaBase { get; set; }

    [Required]
    public int DuracionCita { get; set; } = 15;

    public ICollection<MedicoEspecialidad> MedicoEspecialidades { get; set; } = new List<MedicoEspecialidad>();
}