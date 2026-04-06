using System.Collections.Generic;
using System.Threading.Tasks;
using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;
using GestionMedica.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace GestionMedica.Infrastructure.Repositories
{
    public class RecetaRepository : IRecetaRepository
    {
        private readonly GestionMedicaDbContext _context;

        public RecetaRepository(GestionMedicaDbContext context)
        {
            _context = context;
        }

        public async Task<List<Receta>> ObtenerTodosAsync() => 
            await _context.Recetas
                .Include(r => r.AtencionMedica)
                    .ThenInclude(am => am.PersonalMedico)
                        .ThenInclude(pm => pm.Persona)
                .Include(r => r.DetallesReceta)
                    .ThenInclude(d => d.Medicamento)
                .ToListAsync();

        public async Task<Receta?> ObtenerPorIdAsync(int id) => 
            await _context.Recetas
                .Include(r => r.AtencionMedica)
                .Include(r => r.DetallesReceta)
                    .ThenInclude(d => d.Medicamento)
                .FirstOrDefaultAsync(r => r.Id == id);

        public async Task CrearAsync(Receta entity)
        {
            _context.Recetas.Add(entity);
            await _context.SaveChangesAsync();
        }

        public async Task ActualizarAsync(Receta entity)
        {
            _context.Recetas.Update(entity);
            await _context.SaveChangesAsync();
        }

        public async Task EliminarAsync(int id)
        {
            var entity = await _context.Recetas.FindAsync(id);
            if (entity != null)
            {
                _context.Recetas.Remove(entity);
                await _context.SaveChangesAsync();
            }
        }
    }
}
