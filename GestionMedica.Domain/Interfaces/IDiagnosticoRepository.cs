using GestionMedica.Domain.Entities;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace GestionMedica.Domain.Interfaces
{
    public interface IDiagnosticoRepository
    {
        Task<List<Diagnostico>> ObtenerTodosAsync();
        Task<Diagnostico?> ObtenerPorIdAsync(int id);
        Task CrearAsync(Diagnostico entity);
        Task ActualizarAsync(Diagnostico entity);
        Task EliminarAsync(int id);
    }
}