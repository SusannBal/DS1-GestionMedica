using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Collections.Generic;

namespace GestionMedica.Domain.Entities;

public class VentaFarmacia
{
    [Key]
    public int Id { get; set; }

    [Required]
    public int UsuarioId { get; set; }

    [Required]
    public int MetodoPagoId { get; set; }

    public int? RecetaId { get; set; }
    public int? PersonalMedicoId { get; set; }

    [Required]
    public DateTime FechaVenta { get; set; }

    [Required]
    [Column(TypeName = "decimal(10,2)")]
    public decimal Total { get; set; }

    [Required]
    [MaxLength(50)]
    public string Estado { get; set; } = "Completada";

    [ForeignKey(nameof(UsuarioId))]
    public Usuario? Usuario { get; set; }

    [ForeignKey(nameof(MetodoPagoId))]
    public MetodoPago? MetodoPago { get; set; }

    [ForeignKey(nameof(RecetaId))]
    public Receta? Receta { get; set; }

    [ForeignKey(nameof(PersonalMedicoId))]
    public PersonalMedico? PersonalMedico { get; set; }

    public ICollection<DetalleVentaFarmacia> DetallesVentaFarmacia { get; set; } = new List<DetalleVentaFarmacia>();
}