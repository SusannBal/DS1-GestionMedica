using System.Collections.Generic;
using System.Threading.Tasks;
using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;
using GestionMedica.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace GestionMedica.Infrastructure.Repositories
{
    public class VentaFarmaciaRepository : IVentaFarmaciaRepository
    {
        private readonly GestionMedicaDbContext _context;

        public VentaFarmaciaRepository(GestionMedicaDbContext context)
        {
            _context = context;
        }

        public async Task<List<VentaFarmacia>> ObtenerTodosAsync() => 
            await _context.VentasFarmacia
                .Include(v => v.DetallesVentaFarmacia)
                    .ThenInclude(d => d.Medicamento)
                .ToListAsync();

        public async Task<VentaFarmacia?> ObtenerPorIdAsync(int id) => 
            await _context.VentasFarmacia
                .Include(v => v.DetallesVentaFarmacia)
                    .ThenInclude(d => d.Medicamento)
                .FirstOrDefaultAsync(v => v.Id == id);

        public async Task CrearAsync(VentaFarmacia entity)
        {
            _context.Set<VentaFarmacia>().Add(entity);
            await _context.SaveChangesAsync();
        }

        public async Task ActualizarAsync(VentaFarmacia entity)
        {
            _context.Set<VentaFarmacia>().Update(entity);
            await _context.SaveChangesAsync();
        }

        public async Task EliminarAsync(int id)
        {
            var entity = await _context.Set<VentaFarmacia>().FindAsync(id);
            if (entity != null)
            {
                _context.Set<VentaFarmacia>().Remove(entity);
                await _context.SaveChangesAsync();
            }
        }
    }
}
