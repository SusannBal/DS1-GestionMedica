using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;

namespace GestionMedica.Domain.Entities;

[Index(nameof(PersonaId), IsUnique = true)]
public class PersonalMedico
{
    [Key]
    public int Id { get; set; }

    [Required]
    public int PersonaId { get; set; }

    [Required]
    public int AniosExperiencia { get; set; }

    [MaxLength(50)]
    public string? NumeroLicencia { get; set; }

    public string? Horario { get; set; }

    [ForeignKey(nameof(PersonaId))]
    public Persona? Persona { get; set; }

    public ICollection<MedicoEspecialidad> MedicoEspecialidades { get; set; } = new List<MedicoEspecialidad>();
    public ICollection<Consulta> Consultas { get; set; } = new List<Consulta>();
    public ICollection<Triaje> Triajes { get; set; } = new List<Triaje>();
    public ICollection<AtencionMedica> AtencionesMedicas { get; set; } = new List<AtencionMedica>();
}