using GestionMedica.Domain.Entities;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace GestionMedica.Domain.Interfaces
{
    public interface IUsuarioRepository
    {
        Task<List<Usuario>> ObtenerTodosAsync();
        Task<Usuario?> ObtenerPorIdAsync(int id);
        Task CrearAsync(Usuario entity);
        Task ActualizarAsync(Usuario entity);
        Task EliminarAsync(int id);
    }
}