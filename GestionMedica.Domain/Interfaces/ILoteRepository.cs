using System.Collections.Generic;
using System.Threading.Tasks;
using GestionMedica.Domain.Entities;

namespace GestionMedica.Domain.Interfaces
{
    public interface ILoteRepository
    {
        Task<List<Lote>> ObtenerTodosAsync();
        Task<Lote?> ObtenerPorIdAsync(int id);
        Task CrearAsync(Lote entity);
        Task ActualizarAsync(Lote entity);
        Task EliminarAsync(int id);
    }
}
