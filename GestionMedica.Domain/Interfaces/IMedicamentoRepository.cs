using System.Collections.Generic;
using System.Threading.Tasks;
using GestionMedica.Domain.Entities;

namespace GestionMedica.Domain.Interfaces
{
    public interface IMedicamentoRepository
    {
        Task<List<Medicamento>> ObtenerTodosAsync();
        Task<Medicamento?> ObtenerPorIdAsync(int id);
        Task CrearAsync(Medicamento entity);
        Task ActualizarAsync(Medicamento entity);
        Task EliminarAsync(int id);
    }
}
