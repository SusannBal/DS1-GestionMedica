using System.Collections.Generic;
using System.Threading.Tasks;
using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;
using GestionMedica.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace GestionMedica.Infrastructure.Repositories
{
    public class MedicamentoRepository : IMedicamentoRepository
    {
        private readonly GestionMedicaDbContext _context;

        public MedicamentoRepository(GestionMedicaDbContext context)
        {
            _context = context;
        }

        public async Task<List<Medicamento>> ObtenerTodosAsync() => 
            await _context.Set<Medicamento>().Include(m => m.Lotes).ToListAsync();

        public async Task<Medicamento?> ObtenerPorIdAsync(int id) => 
            await _context.Set<Medicamento>().Include(m => m.Lotes).FirstOrDefaultAsync(m => m.Id == id);

        public async Task CrearAsync(Medicamento entity)
        {
            _context.Set<Medicamento>().Add(entity);
            await _context.SaveChangesAsync();
        }

        public async Task ActualizarAsync(Medicamento entity)
        {
            _context.Set<Medicamento>().Update(entity);
            await _context.SaveChangesAsync();
        }

        public async Task EliminarAsync(int id)
        {
            var entity = await _context.Set<Medicamento>().FindAsync(id);
            if (entity != null)
            {
                _context.Set<Medicamento>().Remove(entity);
                await _context.SaveChangesAsync();
            }
        }
    }
}
