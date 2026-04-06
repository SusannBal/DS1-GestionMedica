using System.Collections.Generic;
using System.Threading.Tasks;
using GestionMedica.Domain.Entities;

namespace GestionMedica.Domain.Interfaces
{
    public interface IRecetaRepository
    {
        Task<List<Receta>> ObtenerTodosAsync();
        Task<Receta?> ObtenerPorIdAsync(int id);
        Task CrearAsync(Receta entity);
        Task ActualizarAsync(Receta entity);
        Task EliminarAsync(int id);
    }
}
