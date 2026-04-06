using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;
using GestionMedica.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace GestionMedica.Infrastructure.Repositories
{
    public class MedicoEspecialidadRepository : IMedicoEspecialidadRepository
    {
        private readonly GestionMedicaDbContext _context;

        public MedicoEspecialidadRepository(GestionMedicaDbContext context)
        {
            _context = context;
        }

        public async Task<List<MedicoEspecialidad>> ObtenerTodosAsync()
        {
            return await _context.MedicoEspecialidades.ToListAsync();
        }

        public async Task<MedicoEspecialidad?> ObtenerPorIdAsync(int id)
        {
            return await _context.MedicoEspecialidades.FindAsync(id);
        }

        public async Task CrearAsync(MedicoEspecialidad entity)
        {
            _context.MedicoEspecialidades.Add(entity);
            await _context.SaveChangesAsync();
        }

        public async Task ActualizarAsync(MedicoEspecialidad entity)
        {
            _context.MedicoEspecialidades.Update(entity);
            await _context.SaveChangesAsync();
        }

        public async Task EliminarAsync(int id)
        {
            var entity = await ObtenerPorIdAsync(id);
            if (entity != null)
            {
                _context.MedicoEspecialidades.Remove(entity);
                await _context.SaveChangesAsync();
            }
        }
    }
}