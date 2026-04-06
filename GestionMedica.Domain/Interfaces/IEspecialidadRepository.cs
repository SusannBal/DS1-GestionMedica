using GestionMedica.Domain.Entities;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace GestionMedica.Domain.Interfaces
{
    public interface IEspecialidadRepository
    {
        Task<List<Especialidad>> ObtenerTodosAsync();
        Task<Especialidad?> ObtenerPorIdAsync(int id);
        Task CrearAsync(Especialidad entity);
        Task ActualizarAsync(Especialidad entity);
        Task EliminarAsync(int id);
    }
}