using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;
using GestionMedica.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace GestionMedica.Infrastructure.Repositories
{
    public class FacturaRepository : IFacturaRepository
    {
        private readonly GestionMedicaDbContext _context;

        public FacturaRepository(GestionMedicaDbContext context)
        {
            _context = context;
        }

        public async Task<List<Factura>> ObtenerTodosAsync()
        {
            return await _context.Facturas
                .Include(f => f.Consulta)
                    .ThenInclude(c => c.Paciente)
                        .ThenInclude(p => p.Persona)
                .Include(f => f.Usuario)
                    .ThenInclude(u => u.Persona)
                .ToListAsync();
        }

        public async Task<Factura?> ObtenerPorIdAsync(int id)
        {
            return await _context.Facturas
                .Include(f => f.Consulta)
                    .ThenInclude(c => c.Paciente)
                        .ThenInclude(p => p.Persona)
                .Include(f => f.Usuario)
                    .ThenInclude(u => u.Persona)
                .FirstOrDefaultAsync(f => f.Id == id);
        }

        public async Task<Factura?> ObtenerPorConsultaIdAsync(int consultaId)
        {
            return await _context.Facturas
                .FirstOrDefaultAsync(f => f.ConsultaId == consultaId);
        }

        public async Task CrearAsync(Factura entity)
        {
            _context.Facturas.Add(entity);
            await _context.SaveChangesAsync();
        }

        public async Task ActualizarAsync(Factura entity)
        {
            _context.Facturas.Update(entity);
            await _context.SaveChangesAsync();
        }

        public async Task EliminarAsync(int id)
        {
            var entity = await ObtenerPorIdAsync(id);
            if (entity != null)
            {
                _context.Facturas.Remove(entity);
                await _context.SaveChangesAsync();
            }
        }
    }
}