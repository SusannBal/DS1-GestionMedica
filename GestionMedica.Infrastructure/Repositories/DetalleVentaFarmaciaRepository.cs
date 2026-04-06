using System.Collections.Generic;
using System.Threading.Tasks;
using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;
using GestionMedica.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace GestionMedica.Infrastructure.Repositories
{
    public class DetalleVentaFarmaciaRepository : IDetalleVentaFarmaciaRepository
    {
        private readonly GestionMedicaDbContext _context;

        public DetalleVentaFarmaciaRepository(GestionMedicaDbContext context)
        {
            _context = context;
        }

        public async Task<List<DetalleVentaFarmacia>> ObtenerTodosAsync() => await _context.Set<DetalleVentaFarmacia>().ToListAsync();

        public async Task<DetalleVentaFarmacia?> ObtenerPorIdAsync(int id) => await _context.Set<DetalleVentaFarmacia>().FindAsync(id);

        public async Task CrearAsync(DetalleVentaFarmacia entity)
        {
            _context.Set<DetalleVentaFarmacia>().Add(entity);
            await _context.SaveChangesAsync();
        }

        public async Task ActualizarAsync(DetalleVentaFarmacia entity)
        {
            _context.Set<DetalleVentaFarmacia>().Update(entity);
            await _context.SaveChangesAsync();
        }

        public async Task EliminarAsync(int id)
        {
            var entity = await _context.Set<DetalleVentaFarmacia>().FindAsync(id);
            if (entity != null)
            {
                _context.Set<DetalleVentaFarmacia>().Remove(entity);
                await _context.SaveChangesAsync();
            }
        }
    }
}
