using System.Collections.Generic;
using System.Threading.Tasks;
using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;
using GestionMedica.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace GestionMedica.Infrastructure.Repositories
{
    public class MovimientoInventarioRepository : IMovimientoInventarioRepository
    {
        private readonly GestionMedicaDbContext _context;

        public MovimientoInventarioRepository(GestionMedicaDbContext context)
        {
            _context = context;
        }

        public async Task<List<MovimientoInventario>> ObtenerTodosAsync() => await _context.Set<MovimientoInventario>().ToListAsync();

        public async Task<MovimientoInventario?> ObtenerPorIdAsync(int id) => await _context.Set<MovimientoInventario>().FindAsync(id);

        public async Task CrearAsync(MovimientoInventario entity)
        {
            _context.Set<MovimientoInventario>().Add(entity);
            await _context.SaveChangesAsync();
        }

        public async Task ActualizarAsync(MovimientoInventario entity)
        {
            _context.Set<MovimientoInventario>().Update(entity);
            await _context.SaveChangesAsync();
        }

        public async Task EliminarAsync(int id)
        {
            var entity = await _context.Set<MovimientoInventario>().FindAsync(id);
            if (entity != null)
            {
                _context.Set<MovimientoInventario>().Remove(entity);
                await _context.SaveChangesAsync();
            }
        }
    }
}
