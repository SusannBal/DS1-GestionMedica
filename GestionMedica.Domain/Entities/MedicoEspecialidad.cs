using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace GestionMedica.Domain.Entities;

[Index(nameof(EspecialidadId), nameof(PersonalMedicoId), IsUnique = true)]
public class MedicoEspecialidad
{
    [Key]
    public int Id { get; set; }

    [Required]
    public int EspecialidadId { get; set; }

    [Required]
    public int PersonalMedicoId { get; set; }

    [ForeignKey(nameof(EspecialidadId))]
    public Especialidad? Especialidad { get; set; }

    [ForeignKey(nameof(PersonalMedicoId))]
    public PersonalMedico? PersonalMedico { get; set; }
}