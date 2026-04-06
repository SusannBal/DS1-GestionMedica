using GestionMedica.Domain.Entities;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace GestionMedica.Domain.Interfaces
{
    public interface IMetodoPagoRepository
    {
        Task<List<MetodoPago>> ObtenerTodosAsync();
        Task<MetodoPago?> ObtenerPorIdAsync(int id);
        Task CrearAsync(MetodoPago entity);
        Task ActualizarAsync(MetodoPago entity);
        Task EliminarAsync(int id);
    }
}