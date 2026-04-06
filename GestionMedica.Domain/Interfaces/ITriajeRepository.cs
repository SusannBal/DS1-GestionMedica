using GestionMedica.Domain.Entities;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace GestionMedica.Domain.Interfaces
{
    public interface ITriajeRepository
    {
        Task<List<Triaje>> ObtenerTodosAsync();
        Task<Triaje?> ObtenerPorIdAsync(int id);
        Task CrearAsync(Triaje entity);
        Task ActualizarAsync(Triaje entity);
        Task EliminarAsync(int id);
    }
}