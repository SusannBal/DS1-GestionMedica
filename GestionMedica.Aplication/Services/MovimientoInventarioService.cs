using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;
using GestionMedica.Aplication.DTOs;

namespace GestionMedica.Aplication.Services
{
    public class MovimientoInventarioService
    {
        private readonly IMovimientoInventarioRepository _repo;

        public MovimientoInventarioService(IMovimientoInventarioRepository repo)
        {
            _repo = repo;
        }

        public async Task<List<MovimientoInventario>> ObtenerTodos() => await _repo.ObtenerTodosAsync();

        public async Task<MovimientoInventario?> ObtenerPorId(int id) => await _repo.ObtenerPorIdAsync(id);
        
        // Basic map creation depending on DTO (To be extended)
    }
}
