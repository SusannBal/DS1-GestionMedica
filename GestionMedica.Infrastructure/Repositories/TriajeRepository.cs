using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;
using GestionMedica.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace GestionMedica.Infrastructure.Repositories
{
    public class TriajeRepository : ITriajeRepository
    {
        private readonly GestionMedicaDbContext _context;

        public TriajeRepository(GestionMedicaDbContext context)
        {
            _context = context;
        }

        public async Task<List<Triaje>> ObtenerTodosAsync()
        {
            return await _context.Triajes.ToListAsync();
        }

        public async Task<Triaje?> ObtenerPorIdAsync(int id)
        {
            return await _context.Triajes.FindAsync(id);
        }

        public async Task<Triaje?> ObtenerPorConsultaIdAsync(int consultaId)
        {
            return await _context.Triajes.FirstOrDefaultAsync(t => t.ConsultaId == consultaId);
        }

        public async Task CrearAsync(Triaje entity)
        {
            _context.Triajes.Add(entity);
            await _context.SaveChangesAsync();
        }

        public async Task ActualizarAsync(Triaje entity)
        {
            _context.Triajes.Update(entity);
            await _context.SaveChangesAsync();
        }

        public async Task EliminarAsync(int id)
        {
            var entity = await ObtenerPorIdAsync(id);
            if (entity != null)
            {
                _context.Triajes.Remove(entity);
                await _context.SaveChangesAsync();
            }
        }
    }
}