using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;
using GestionMedica.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace GestionMedica.Infrastructure.Repositories
{
    public class UsuarioRolRepository : IUsuarioRolRepository
    {
        private readonly GestionMedicaDbContext _context;

        public UsuarioRolRepository(GestionMedicaDbContext context)
        {
            _context = context;
        }

        public async Task<List<UsuarioRol>> ObtenerTodosAsync()
        {
            return await _context.UsuarioRoles.ToListAsync();
        }

        public async Task<UsuarioRol?> ObtenerPorIdAsync(int id)
        {
            return await _context.UsuarioRoles.FindAsync(id);
        }

        public async Task CrearAsync(UsuarioRol entity)
        {
            _context.UsuarioRoles.Add(entity);
            await _context.SaveChangesAsync();
        }

        public async Task ActualizarAsync(UsuarioRol entity)
        {
            _context.UsuarioRoles.Update(entity);
            await _context.SaveChangesAsync();
        }

        public async Task EliminarAsync(int id)
        {
            var entity = await ObtenerPorIdAsync(id);
            if (entity != null)
            {
                _context.UsuarioRoles.Remove(entity);
                await _context.SaveChangesAsync();
            }
        }
    }
}