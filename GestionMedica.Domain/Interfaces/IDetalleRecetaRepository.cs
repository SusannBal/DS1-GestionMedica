using System.Collections.Generic;
using System.Threading.Tasks;
using GestionMedica.Domain.Entities;

namespace GestionMedica.Domain.Interfaces
{
    public interface IDetalleRecetaRepository
    {
        Task<List<DetalleReceta>> ObtenerTodosAsync();
        Task<DetalleReceta?> ObtenerPorIdAsync(int id);
        Task CrearAsync(DetalleReceta entity);
        Task ActualizarAsync(DetalleReceta entity);
        Task EliminarAsync(int id);
    }
}
