using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;
using GestionMedica.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace GestionMedica.Infrastructure.Repositories
{
    public class ConsultaRepository : IConsultaRepository
    {
        private readonly GestionMedicaDbContext _context;

        public ConsultaRepository(GestionMedicaDbContext context)
        {
            _context = context;
        }

        public async Task<List<Consulta>> ObtenerTodosAsync()
        {
            return await _context.Consultas
                .Include(c => c.Paciente)
                    .ThenInclude(p => p.Persona)
                .Include(c => c.PersonalMedico)
                    .ThenInclude(pm => pm.Persona)
                .ToListAsync();
        }

        public async Task<Consulta?> ObtenerPorIdAsync(int id)
        {
            return await _context.Consultas
                .Include(c => c.Paciente)
                    .ThenInclude(p => p.Persona)
                .Include(c => c.PersonalMedico)
                    .ThenInclude(pm => pm.Persona)
                .FirstOrDefaultAsync(c => c.Id == id);
        }

        public async Task CrearAsync(Consulta entity)
        {
            _context.Consultas.Add(entity);
            await _context.SaveChangesAsync();
        }

        public async Task ActualizarAsync(Consulta entity)
        {
            _context.Consultas.Update(entity);
            await _context.SaveChangesAsync();
        }

        public async Task EliminarAsync(int id)
        {
            var entity = await ObtenerPorIdAsync(id);
            if (entity != null)
            {
                _context.Consultas.Remove(entity);
                await _context.SaveChangesAsync();
            }
        }
    }
}