using GestionMedica.Domain.Entities;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace GestionMedica.Domain.Interfaces
{
    public interface IRolRepository
    {
        Task<List<Rol>> ObtenerTodosAsync();
        Task<Rol?> ObtenerPorIdAsync(int id);
        Task CrearAsync(Rol entity);
        Task ActualizarAsync(Rol entity);
        Task EliminarAsync(int id);
    }
}