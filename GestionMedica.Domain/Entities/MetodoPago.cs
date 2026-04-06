using System.ComponentModel.DataAnnotations;
using System.Collections.Generic;

namespace GestionMedica.Domain.Entities;

public class MetodoPago
{
    [Key]
    public int Id { get; set; }

    [Required]
    [MaxLength(50)]
    public required string Nombre { get; set; }

    [Required]
    [MaxLength(250)]
    public required string Descripcion { get; set; }

    [Required]
    public bool Estado { get; set; }

    public ICollection<Factura> Facturas { get; set; } = new List<Factura>();
    public ICollection<VentaFarmacia> VentasFarmacia { get; set; } = new List<VentaFarmacia>();
}