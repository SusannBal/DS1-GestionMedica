using GestionMedica.Domain.Entities;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace GestionMedica.Domain.Interfaces
{
    public interface IAtencionMedicaRepository
    {
        Task<List<AtencionMedica>> ObtenerTodosAsync();
        Task<AtencionMedica?> ObtenerPorIdAsync(int id);
        Task CrearAsync(AtencionMedica entity);
        Task ActualizarAsync(AtencionMedica entity);
        Task EliminarAsync(int id);
    }
}