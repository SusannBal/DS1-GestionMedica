using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;
using GestionMedica.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace GestionMedica.Infrastructure.Repositories
{
    public class DiagnosticoAtencionRepository : IDiagnosticoAtencionRepository
    {
        private readonly GestionMedicaDbContext _context;

        public DiagnosticoAtencionRepository(GestionMedicaDbContext context)
        {
            _context = context;
        }

        public async Task<List<DiagnosticoAtencion>> ObtenerTodosAsync()
        {
            return await _context.DiagnosticoAtenciones.ToListAsync();
        }

        public async Task<DiagnosticoAtencion?> ObtenerPorIdAsync(int id)
        {
            return await _context.DiagnosticoAtenciones.FindAsync(id);
        }

        public async Task CrearAsync(DiagnosticoAtencion entity)
        {
            _context.DiagnosticoAtenciones.Add(entity);
            await _context.SaveChangesAsync();
        }

        public async Task ActualizarAsync(DiagnosticoAtencion entity)
        {
            _context.DiagnosticoAtenciones.Update(entity);
            await _context.SaveChangesAsync();
        }

        public async Task EliminarAsync(int id)
        {
            var entity = await ObtenerPorIdAsync(id);
            if (entity != null)
            {
                _context.DiagnosticoAtenciones.Remove(entity);
                await _context.SaveChangesAsync();
            }
        }
    }
}