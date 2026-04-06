using System;
using System.ComponentModel.DataAnnotations;

namespace GestionMedica.Aplication.DTOs;

public class UsuarioDTO
{
    public int? Id { get; set; }

    [Required]
    public int PersonaId { get; set; }

    [Required]
    [MaxLength(70)]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required]
    [MaxLength(50)]
    public string Username { get; set; } = string.Empty;

    [Required]
    [MaxLength(50)]
    public string Password { get; set; } = string.Empty;

    public bool AccesoFinanzas { get; set; } = false;
}