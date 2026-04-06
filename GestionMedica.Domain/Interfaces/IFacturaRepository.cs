using GestionMedica.Domain.Entities;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace GestionMedica.Domain.Interfaces
{
    public interface IFacturaRepository
    {
        Task<List<Factura>> ObtenerTodosAsync();
        Task<Factura?> ObtenerPorIdAsync(int id);
        Task<Factura?> ObtenerPorConsultaIdAsync(int consultaId);
        Task CrearAsync(Factura entity);
        Task ActualizarAsync(Factura entity);
        Task EliminarAsync(int id);
    }
}