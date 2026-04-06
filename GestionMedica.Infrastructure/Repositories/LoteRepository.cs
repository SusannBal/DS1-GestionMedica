using System.Collections.Generic;
using System.Threading.Tasks;
using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;
using GestionMedica.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace GestionMedica.Infrastructure.Repositories
{
    public class LoteRepository : ILoteRepository
    {
        private readonly GestionMedicaDbContext _context;

        public LoteRepository(GestionMedicaDbContext context)
        {
            _context = context;
        }

        public async Task<List<Lote>> ObtenerTodosAsync() => await _context.Set<Lote>().ToListAsync();

        public async Task<Lote?> ObtenerPorIdAsync(int id) => await _context.Set<Lote>().FindAsync(id);

        public async Task CrearAsync(Lote entity)
        {
            _context.Set<Lote>().Add(entity);
            await _context.SaveChangesAsync();
        }

        public async Task ActualizarAsync(Lote entity)
        {
            _context.Set<Lote>().Update(entity);
            await _context.SaveChangesAsync();
        }

        public async Task EliminarAsync(int id)
        {
            var entity = await _context.Set<Lote>().FindAsync(id);
            if (entity != null)
            {
                _context.Set<Lote>().Remove(entity);
                await _context.SaveChangesAsync();
            }
        }
    }
}
