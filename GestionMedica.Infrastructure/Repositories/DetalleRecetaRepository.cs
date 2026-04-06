using System.Collections.Generic;
using System.Threading.Tasks;
using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;
using GestionMedica.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace GestionMedica.Infrastructure.Repositories
{
    public class DetalleRecetaRepository : IDetalleRecetaRepository
    {
        private readonly GestionMedicaDbContext _context;

        public DetalleRecetaRepository(GestionMedicaDbContext context)
        {
            _context = context;
        }

        public async Task<List<DetalleReceta>> ObtenerTodosAsync() => await _context.Set<DetalleReceta>().ToListAsync();

        public async Task<DetalleReceta?> ObtenerPorIdAsync(int id) => await _context.Set<DetalleReceta>().FindAsync(id);

        public async Task CrearAsync(DetalleReceta entity)
        {
            _context.Set<DetalleReceta>().Add(entity);
            await _context.SaveChangesAsync();
        }

        public async Task ActualizarAsync(DetalleReceta entity)
        {
            _context.Set<DetalleReceta>().Update(entity);
            await _context.SaveChangesAsync();
        }

        public async Task EliminarAsync(int id)
        {
            var entity = await _context.Set<DetalleReceta>().FindAsync(id);
            if (entity != null)
            {
                _context.Set<DetalleReceta>().Remove(entity);
                await _context.SaveChangesAsync();
            }
        }
    }
}
