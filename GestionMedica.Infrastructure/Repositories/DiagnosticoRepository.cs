using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;
using GestionMedica.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace GestionMedica.Infrastructure.Repositories
{
    public class DiagnosticoRepository : IDiagnosticoRepository
    {
        private readonly GestionMedicaDbContext _context;

        public DiagnosticoRepository(GestionMedicaDbContext context)
        {
            _context = context;
        }

        public async Task<List<Diagnostico>> ObtenerTodosAsync()
        {
            return await _context.Diagnosticos.ToListAsync();
        }

        public async Task<Diagnostico?> ObtenerPorIdAsync(int id)
        {
            return await _context.Diagnosticos.FindAsync(id);
        }

        public async Task CrearAsync(Diagnostico entity)
        {
            _context.Diagnosticos.Add(entity);
            await _context.SaveChangesAsync();
        }

        public async Task ActualizarAsync(Diagnostico entity)
        {
            _context.Diagnosticos.Update(entity);
            await _context.SaveChangesAsync();
        }

        public async Task EliminarAsync(int id)
        {
            var entity = await ObtenerPorIdAsync(id);
            if (entity != null)
            {
                _context.Diagnosticos.Remove(entity);
                await _context.SaveChangesAsync();
            }
        }
    }
}