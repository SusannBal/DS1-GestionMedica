using GestionMedica.Domain.Entities;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace GestionMedica.Domain.Interfaces
{
    public interface IPersonalMedicoRepository
    {
        Task<List<PersonalMedico>> ObtenerTodosAsync();
        Task<PersonalMedico?> ObtenerPorIdAsync(int id);
        Task CrearAsync(PersonalMedico entity);
        Task ActualizarAsync(PersonalMedico entity);
        Task EliminarAsync(int id);
    }
}