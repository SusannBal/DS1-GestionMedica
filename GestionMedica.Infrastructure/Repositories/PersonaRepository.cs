using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;
using GestionMedica.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;
using System.Threading.Tasks;

namespace GestionMedica.Infrastructure.Repositories
{
    public class PersonaRepository : IPersonaRepository
    {
        private readonly GestionMedicaDbContext _context;

        public PersonaRepository(GestionMedicaDbContext context)
        {
            _context = context;
        }

        public async Task<List<Persona>> ObtenerTodosAsync()
        {
            return await _context.Personas.ToListAsync();
        }

        public async Task<Persona?> ObtenerPorIdAsync(int id)
        {
            return await _context.Personas.FindAsync(id);
        }

        public async Task CrearAsync(Persona persona)
        {
            _context.Personas.Add(persona);
            await _context.SaveChangesAsync();
        }

        public async Task ActualizarAsync(Persona persona)
        {
            _context.Personas.Update(persona);
            await _context.SaveChangesAsync();
        }

        public async Task EliminarAsync(int id)
        {
            var persona = await ObtenerPorIdAsync(id);
            if (persona != null)
            {
                _context.Personas.Remove(persona);
                await _context.SaveChangesAsync();
            }
        }
    }
}
