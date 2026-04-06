using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;
using GestionMedica.Aplication.DTOs;

namespace GestionMedica.Aplication.Services
{
    public class DetalleRecetaService
    {
        private readonly IDetalleRecetaRepository _repo;

        public DetalleRecetaService(IDetalleRecetaRepository repo)
        {
            _repo = repo;
        }

        public async Task<List<DetalleReceta>> ObtenerTodos() => await _repo.ObtenerTodosAsync();

        public async Task<DetalleReceta?> ObtenerPorId(int id) => await _repo.ObtenerPorIdAsync(id);
        
        // Basic map creation depending on DTO (To be extended)
    }
}
