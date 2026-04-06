using System.ComponentModel.DataAnnotations;

namespace GestionMedica.Aplication.DTOs;

public class UsuarioRolDTO
{
    public int? Id { get; set; }

    [Required]
    public int UsuarioId { get; set; }

    [Required]
    public int RolId { get; set; }
}