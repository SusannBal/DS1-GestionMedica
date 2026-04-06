using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;
using GestionMedica.Aplication.DTOs;

namespace GestionMedica.Aplication.Services
{
    public class RecetaService
    {
        private readonly IRecetaRepository _repo;

        public RecetaService(IRecetaRepository repo)
        {
            _repo = repo;
        }

        public async Task<List<Receta>> ObtenerTodos() => await _repo.ObtenerTodosAsync();
        public async Task<Receta?> ObtenerPorId(int id) => await _repo.ObtenerPorIdAsync(id);

        public async Task<Receta> Crear(RecetaDTO dto)
        {
            var entity = new Receta
            {
                AtencionMedicaId = dto.AtencionMedicaId,
                FechaEmision = dto.FechaEmision,
                IndicacionesGenerales = dto.IndicacionesGenerales
            };
            await _repo.CrearAsync(entity);
            return entity;
        }
    }
}
