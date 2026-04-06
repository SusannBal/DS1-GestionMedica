using GestionMedica.Domain.Entities;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace GestionMedica.Domain.Interfaces
{
    public interface IUsuarioRolRepository
    {
        Task<List<UsuarioRol>> ObtenerTodosAsync();
        Task<UsuarioRol?> ObtenerPorIdAsync(int id);
        Task CrearAsync(UsuarioRol entity);
        Task ActualizarAsync(UsuarioRol entity);
        Task EliminarAsync(int id);
    }
}