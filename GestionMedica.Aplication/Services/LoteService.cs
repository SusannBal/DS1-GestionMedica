using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;
using GestionMedica.Aplication.DTOs;

namespace GestionMedica.Aplication.Services
{
    public class LoteService
    {
        private readonly ILoteRepository _repo;

        public LoteService(ILoteRepository repo)
        {
            _repo = repo;
        }

        public async Task<List<Lote>> ObtenerTodos() => await _repo.ObtenerTodosAsync();

        public async Task<Lote?> ObtenerPorId(int id) => await _repo.ObtenerPorIdAsync(id);
        
        // Basic map creation depending on DTO (To be extended)
    }
}
