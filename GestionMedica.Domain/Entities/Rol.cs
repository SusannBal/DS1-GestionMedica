using System.ComponentModel.DataAnnotations;
using System.Collections.Generic;

namespace GestionMedica.Domain.Entities;

public class Rol
{
    [Key]
    public int Id { get; set; }

    [Required]
    [MaxLength(50)]
    public required string Nombre { get; set; }

    public ICollection<UsuarioRol> UsuarioRoles { get; set; } = new List<UsuarioRol>();
}