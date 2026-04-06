using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;
using GestionMedica.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace GestionMedica.Infrastructure.Repositories
{
    public class MetodoPagoRepository : IMetodoPagoRepository
    {
        private readonly GestionMedicaDbContext _context;

        public MetodoPagoRepository(GestionMedicaDbContext context)
        {
            _context = context;
        }

        public async Task<List<MetodoPago>> ObtenerTodosAsync()
        {
            return await _context.MetodosPago.ToListAsync();
        }

        public async Task<MetodoPago?> ObtenerPorIdAsync(int id)
        {
            return await _context.MetodosPago.FindAsync(id);
        }

        public async Task CrearAsync(MetodoPago entity)
        {
            _context.MetodosPago.Add(entity);
            await _context.SaveChangesAsync();
        }

        public async Task ActualizarAsync(MetodoPago entity)
        {
            _context.MetodosPago.Update(entity);
            await _context.SaveChangesAsync();
        }

        public async Task EliminarAsync(int id)
        {
            var entity = await ObtenerPorIdAsync(id);
            if (entity != null)
            {
                _context.MetodosPago.Remove(entity);
                await _context.SaveChangesAsync();
            }
        }
    }
}