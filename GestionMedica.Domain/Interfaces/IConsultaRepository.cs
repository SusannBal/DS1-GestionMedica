using GestionMedica.Domain.Entities;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace GestionMedica.Domain.Interfaces
{
    public interface IConsultaRepository
    {
        Task<List<Consulta>> ObtenerTodosAsync();
        Task<Consulta?> ObtenerPorIdAsync(int id);
        Task CrearAsync(Consulta entity);
        Task ActualizarAsync(Consulta entity);
        Task EliminarAsync(int id);
    }
}