using System.ComponentModel.DataAnnotations;

namespace GestionMedica.Aplication.DTOs;

public class DiagnosticoDTO
{
    public int? Id { get; set; }

    [Required]
    [MaxLength(250)]
    public string Descripcion { get; set; } = string.Empty;
}