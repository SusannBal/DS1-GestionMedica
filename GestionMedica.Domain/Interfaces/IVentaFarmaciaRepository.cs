using System.Collections.Generic;
using System.Threading.Tasks;
using GestionMedica.Domain.Entities;

namespace GestionMedica.Domain.Interfaces
{
    public interface IVentaFarmaciaRepository
    {
        Task<List<VentaFarmacia>> ObtenerTodosAsync();
        Task<VentaFarmacia?> ObtenerPorIdAsync(int id);
        Task CrearAsync(VentaFarmacia entity);
        Task ActualizarAsync(VentaFarmacia entity);
        Task EliminarAsync(int id);
    }
}
