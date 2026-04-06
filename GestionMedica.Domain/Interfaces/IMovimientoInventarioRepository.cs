using System.Collections.Generic;
using System.Threading.Tasks;
using GestionMedica.Domain.Entities;

namespace GestionMedica.Domain.Interfaces
{
    public interface IMovimientoInventarioRepository
    {
        Task<List<MovimientoInventario>> ObtenerTodosAsync();
        Task<MovimientoInventario?> ObtenerPorIdAsync(int id);
        Task CrearAsync(MovimientoInventario entity);
        Task ActualizarAsync(MovimientoInventario entity);
        Task EliminarAsync(int id);
    }
}
