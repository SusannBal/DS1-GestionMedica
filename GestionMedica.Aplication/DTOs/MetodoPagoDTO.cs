using System.ComponentModel.DataAnnotations;

namespace GestionMedica.Aplication.DTOs;

public class MetodoPagoDTO
{
    public int? Id { get; set; }

    [Required]
    [MaxLength(50)]
    public string Nombre { get; set; } = string.Empty;

    [Required]
    [MaxLength(250)]
    public string Descripcion { get; set; } = string.Empty;

    [Required]
    public bool Estado { get; set; }
}