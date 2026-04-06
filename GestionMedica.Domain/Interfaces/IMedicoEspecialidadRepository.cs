using GestionMedica.Domain.Entities;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace GestionMedica.Domain.Interfaces
{
    public interface IMedicoEspecialidadRepository
    {
        Task<List<MedicoEspecialidad>> ObtenerTodosAsync();
        Task<MedicoEspecialidad?> ObtenerPorIdAsync(int id);
        Task CrearAsync(MedicoEspecialidad entity);
        Task ActualizarAsync(MedicoEspecialidad entity);
        Task EliminarAsync(int id);
    }
}