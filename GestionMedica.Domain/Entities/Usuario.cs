using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;

namespace GestionMedica.Domain.Entities;

[Index(nameof(Email), IsUnique = true)]
public class Usuario
{
    [Key]
    public int Id { get; set; }

    [Required]
    public int PersonaId { get; set; }

    [Required]
    [MaxLength(50)]
    public required string Username { get; set; }

    [Required]
    [MaxLength(255)]
    public required string Password { get; set; }

    public bool Activo { get; set; } = true;
    public bool AccesoFinanzas { get; set; } = false;

    [Required]
    [MaxLength(70)]
    [EmailAddress]
    public required string Email { get; set; }

    [ForeignKey(nameof(PersonaId))]
    public Persona? Persona { get; set; }

    public ICollection<UsuarioRol> UsuarioRoles { get; set; } = new List<UsuarioRol>();
    public ICollection<Consulta> Consultas { get; set; } = new List<Consulta>();
    public ICollection<Factura> Facturas { get; set; } = new List<Factura>();
    public ICollection<MovimientoInventario> MovimientosInventario { get; set; } = new List<MovimientoInventario>();
    public ICollection<VentaFarmacia> VentasFarmacia { get; set; } = new List<VentaFarmacia>();
}