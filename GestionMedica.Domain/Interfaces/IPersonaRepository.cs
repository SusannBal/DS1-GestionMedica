using GestionMedica.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace GestionMedica.Domain.Interfaces
{
    public interface IPersonaRepository
    {
        Task<List<Persona>> ObtenerTodosAsync();
        Task<Persona?> ObtenerPorIdAsync(int id);
        Task CrearAsync(Persona persona);
        Task ActualizarAsync(Persona persona);
        Task EliminarAsync(int id);
    }
}
