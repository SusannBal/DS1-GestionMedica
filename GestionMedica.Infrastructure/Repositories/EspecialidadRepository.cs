using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;
using GestionMedica.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace GestionMedica.Infrastructure.Repositories
{
    public class EspecialidadRepository : IEspecialidadRepository
    {
        private readonly GestionMedicaDbContext _context;

        public EspecialidadRepository(GestionMedicaDbContext context)
        {
            _context = context;
        }

        public async Task<List<Especialidad>> ObtenerTodosAsync()
        {
            return await _context.Especialidades.ToListAsync();
        }

        public async Task<Especialidad?> ObtenerPorIdAsync(int id)
        {
            return await _context.Especialidades.FindAsync(id);
        }

        public async Task CrearAsync(Especialidad entity)
        {
            _context.Especialidades.Add(entity);
            await _context.SaveChangesAsync();
        }

        public async Task ActualizarAsync(Especialidad entity)
        {
            _context.Especialidades.Update(entity);
            await _context.SaveChangesAsync();
        }

        public async Task EliminarAsync(int id)
        {
            var entity = await ObtenerPorIdAsync(id);
            if (entity != null)
            {
                _context.Especialidades.Remove(entity);
                await _context.SaveChangesAsync();
            }
        }
    }
}