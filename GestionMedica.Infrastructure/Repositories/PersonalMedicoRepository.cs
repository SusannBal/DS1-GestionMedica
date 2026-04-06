using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;
using GestionMedica.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace GestionMedica.Infrastructure.Repositories
{
    public class PersonalMedicoRepository : IPersonalMedicoRepository
    {
        private readonly GestionMedicaDbContext _context;

        public PersonalMedicoRepository(GestionMedicaDbContext context)
        {
            _context = context;
        }

        public async Task<List<PersonalMedico>> ObtenerTodosAsync()
        {
            return await _context.PersonalMedicos
                .Include(p => p.Persona)
                .Include(p => p.MedicoEspecialidades)
                    .ThenInclude(me => me.Especialidad)
                .ToListAsync();
        }

        public async Task<PersonalMedico?> ObtenerPorIdAsync(int id)
        {
            return await _context.PersonalMedicos
                .Include(p => p.Persona)
                .Include(p => p.MedicoEspecialidades)
                    .ThenInclude(me => me.Especialidad)
                .FirstOrDefaultAsync(p => p.Id == id);
        }

        public async Task CrearAsync(PersonalMedico entity)
        {
            _context.PersonalMedicos.Add(entity);
            await _context.SaveChangesAsync();
        }

        public async Task ActualizarAsync(PersonalMedico entity)
        {
            var existing = await _context.PersonalMedicos
                .Include(p => p.MedicoEspecialidades)
                .FirstOrDefaultAsync(p => p.Id == entity.Id);

            if (existing != null)
            {
                _context.Entry(existing).CurrentValues.SetValues(entity);
                await _context.SaveChangesAsync();
            }
        }

        public async Task EliminarAsync(int id)
        {
            var entity = await ObtenerPorIdAsync(id);
            if (entity != null)
            {
                _context.PersonalMedicos.Remove(entity);
                await _context.SaveChangesAsync();
            }
        }
    }
}