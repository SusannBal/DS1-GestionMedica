using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;
using GestionMedica.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace GestionMedica.Infrastructure.Repositories
{
    public class PacienteRepository : IPacienteRepository
    {
        private readonly GestionMedicaDbContext _context;

        public PacienteRepository(GestionMedicaDbContext context)
        {
            _context = context;
        }

        public async Task<List<Paciente>> ObtenerTodosAsync(string? ci = null)
        {
            var query = _context.Pacientes.Include(p => p.Persona).AsQueryable();
            
            if (!string.IsNullOrEmpty(ci))
            {
                query = query.Where(p => p.Persona.Ci.Contains(ci));
            }
            
            return await query.ToListAsync();
        }

        public async Task<List<Paciente>> ObtenerPorMedicoAsync(int medicoId)
        {
            // Filtramos pacientes que tengan al menos una consulta con el médico especificado
            return await _context.Consultas
                .Where(c => c.PersonalMedicoId == medicoId)
                .Select(c => c.Paciente!)
                .Distinct()
                .Include(p => p.Persona)
                .ToListAsync();
        }

        public async Task<Paciente?> ObtenerPorIdAsync(int id)
        {
            return await _context.Pacientes.FindAsync(id);
        }

        public async Task CrearAsync(Paciente entity)
        {
            _context.Pacientes.Add(entity);
            await _context.SaveChangesAsync();
        }

        public async Task ActualizarAsync(Paciente entity)
        {
            _context.Pacientes.Update(entity);
            await _context.SaveChangesAsync();
        }

        public async Task EliminarAsync(int id)
        {
            var entity = await ObtenerPorIdAsync(id);
            if (entity != null)
            {
                _context.Pacientes.Remove(entity);
                await _context.SaveChangesAsync();
            }
        }
    }
}