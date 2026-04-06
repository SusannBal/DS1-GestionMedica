using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;
using GestionMedica.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace GestionMedica.Infrastructure.Repositories
{
    public class AtencionMedicaRepository : IAtencionMedicaRepository
    {
        private readonly GestionMedicaDbContext _context;

        public AtencionMedicaRepository(GestionMedicaDbContext context)
        {
            _context = context;
        }

        public async Task<List<AtencionMedica>> ObtenerTodosAsync()
        {
            return await _context.AtencionesMedicas.ToListAsync();
        }

        public async Task<AtencionMedica?> ObtenerPorIdAsync(int id)
        {
            return await _context.AtencionesMedicas.FindAsync(id);
        }

        public async Task CrearAsync(AtencionMedica entity)
        {
            _context.AtencionesMedicas.Add(entity);
            await _context.SaveChangesAsync();
        }

        public async Task ActualizarAsync(AtencionMedica entity)
        {
            _context.AtencionesMedicas.Update(entity);
            await _context.SaveChangesAsync();
        }

        public async Task EliminarAsync(int id)
        {
            var entity = await ObtenerPorIdAsync(id);
            if (entity != null)
            {
                _context.AtencionesMedicas.Remove(entity);
                await _context.SaveChangesAsync();
            }
        }
    }
}