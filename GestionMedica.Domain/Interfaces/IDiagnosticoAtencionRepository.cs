using GestionMedica.Domain.Entities;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace GestionMedica.Domain.Interfaces
{
    public interface IDiagnosticoAtencionRepository
    {
        Task<List<DiagnosticoAtencion>> ObtenerTodosAsync();
        Task<DiagnosticoAtencion?> ObtenerPorIdAsync(int id);
        Task CrearAsync(DiagnosticoAtencion entity);
        Task ActualizarAsync(DiagnosticoAtencion entity);
        Task EliminarAsync(int id);
    }
}