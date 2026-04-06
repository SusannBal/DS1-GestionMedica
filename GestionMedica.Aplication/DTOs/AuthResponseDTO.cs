using System;

namespace GestionMedica.Aplication.DTOs;

public class AuthResponseDTO
{
    public string Token { get; set; } = string.Empty;
    public string Username { get; set; } = string.Empty;
    public string Nombre { get; set; } = string.Empty;
    public string Rol { get; set; } = string.Empty;
    public int UsuarioId { get; set; }
    public int? MedicoId { get; set; }
    public bool AccesoFinanzas { get; set; }
}
