using System.Collections.Generic;
using System.Threading.Tasks;
using GestionMedica.Domain.Entities;

namespace GestionMedica.Domain.Interfaces
{
    public interface IDetalleVentaFarmaciaRepository
    {
        Task<List<DetalleVentaFarmacia>> ObtenerTodosAsync();
        Task<DetalleVentaFarmacia?> ObtenerPorIdAsync(int id);
        Task CrearAsync(DetalleVentaFarmacia entity);
        Task ActualizarAsync(DetalleVentaFarmacia entity);
        Task EliminarAsync(int id);
    }
}
