using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Reflection.Emit;
using System.Text;
using System.Linq;
using Microsoft.EntityFrameworkCore;
using GestionMedica.Domain.Entities;

namespace GestionMedica.Infrastructure.Data
{
    public class GestionMedicaDbContext: DbContext
    {
        public GestionMedicaDbContext(DbContextOptions<GestionMedicaDbContext> options)
       : base(options)
        {
        }

        public DbSet<Persona> Personas { get; set; } = null!;
        public DbSet<Usuario> Usuarios { get; set; } = null!;
        public DbSet<Rol> Roles { get; set; } = null!;
        public DbSet<UsuarioRol> UsuarioRoles { get; set; } = null!;
        public DbSet<PersonalMedico> PersonalMedicos { get; set; } = null!;
        public DbSet<Especialidad> Especialidades { get; set; } = null!;
        public DbSet<MedicoEspecialidad> MedicoEspecialidades { get; set; } = null!;
        public DbSet<Paciente> Pacientes { get; set; } = null!;
        public DbSet<Consulta> Consultas { get; set; } = null!;
        public DbSet<MetodoPago> MetodosPago { get; set; } = null!;
        public DbSet<Factura> Facturas { get; set; } = null!;
        public DbSet<Triaje> Triajes { get; set; } = null!;
        public DbSet<AtencionMedica> AtencionesMedicas { get; set; } = null!;
        public DbSet<Diagnostico> Diagnosticos { get; set; } = null!;
        public DbSet<DiagnosticoAtencion> DiagnosticoAtenciones { get; set; } = null!;
        public DbSet<Medicamento> Medicamentos { get; set; } = null!;
        public DbSet<Lote> Lotes { get; set; } = null!;
        public DbSet<MovimientoInventario> MovimientosInventario { get; set; } = null!;
        public DbSet<Receta> Recetas { get; set; } = null!;
        public DbSet<DetalleReceta> DetallesReceta { get; set; } = null!;
        public DbSet<VentaFarmacia> VentasFarmacia { get; set; } = null!;
        public DbSet<DetalleVentaFarmacia> DetallesVentaFarmacia { get; set; } = null!;

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);


            modelBuilder.Entity<Persona>()
                .HasIndex(p => p.Ci)
                .IsUnique();

            modelBuilder.Entity<Usuario>()
                .HasIndex(u => u.Email)
                .IsUnique();

            modelBuilder.Entity<MedicoEspecialidad>()
                .HasIndex(me => new { me.EspecialidadId, me.PersonalMedicoId })
                .IsUnique();


            modelBuilder.Entity<PersonalMedico>()
                .HasOne(pm => pm.Persona)
                .WithOne(p => p.PersonalMedico)
                .HasForeignKey<PersonalMedico>(pm => pm.PersonaId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Paciente>()
                .HasOne(pa => pa.Persona)
                .WithOne(p => p.Paciente)
                .HasForeignKey<Paciente>(pa => pa.PersonaId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Factura>()
                .HasOne(f => f.Consulta)
                .WithOne(c => c.Factura)
                .HasForeignKey<Factura>(f => f.ConsultaId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Triaje>()
                .HasOne(t => t.Consulta)
                .WithOne(c => c.Triaje)
                .HasForeignKey<Triaje>(t => t.ConsultaId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<AtencionMedica>()
                .HasOne(am => am.Consulta)
                .WithOne(c => c.AtencionMedica)
                .HasForeignKey<AtencionMedica>(am => am.ConsultaId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Usuario>()
                .HasOne(u => u.Persona)
                .WithOne(p => p.Usuario)
                .HasForeignKey<Usuario>(u => u.PersonaId)
                .OnDelete(DeleteBehavior.Restrict);


            modelBuilder.Entity<Consulta>().Property(x => x.Precio).HasColumnType("decimal(10,2)");
            modelBuilder.Entity<Factura>().Property(x => x.MontoTotal).HasColumnType("decimal(10,2)");
            modelBuilder.Entity<Triaje>().Property(x => x.Peso).HasColumnType("decimal(5,2)");
            modelBuilder.Entity<Triaje>().Property(x => x.Talla).HasColumnType("decimal(5,2)");
            modelBuilder.Entity<Triaje>().Property(x => x.IMC).HasColumnType("decimal(5,2)");
            modelBuilder.Entity<Triaje>().Property(x => x.Temperatura).HasColumnType("decimal(4,2)");
            modelBuilder.Entity<Medicamento>().Property(x => x.PrecioUnitario).HasColumnType("decimal(10,2)");
            modelBuilder.Entity<Lote>().Property(x => x.PrecioCompra).HasColumnType("decimal(10,2)");
            modelBuilder.Entity<VentaFarmacia>().Property(x => x.Total).HasColumnType("decimal(10,2)");
            modelBuilder.Entity<DetalleVentaFarmacia>().Property(x => x.PrecioUnitario).HasColumnType("decimal(10,2)");


            foreach (var relationship in modelBuilder.Model.GetEntityTypes().SelectMany(e => e.GetForeignKeys()))
            {
                if (relationship.DeleteBehavior == DeleteBehavior.Cascade)
                {
                    relationship.DeleteBehavior = DeleteBehavior.Restrict;
                }
            }
        }

    }
}
