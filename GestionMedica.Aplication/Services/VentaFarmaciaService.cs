using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;
using GestionMedica.Aplication.DTOs;

namespace GestionMedica.Aplication.Services
{
    public class VentaFarmaciaService
    {
        private readonly IVentaFarmaciaRepository _repo;
        private readonly IMedicamentoRepository _medRepo;

        public VentaFarmaciaService(IVentaFarmaciaRepository repo, IMedicamentoRepository medRepo)
        {
            _repo = repo;
            _medRepo = medRepo;
        }

        public async Task<List<VentaFarmacia>> ObtenerTodos() => await _repo.ObtenerTodosAsync();

        public async Task<VentaFarmacia?> ObtenerPorId(int id) => await _repo.ObtenerPorIdAsync(id);

        public async Task Crear(VentaFarmaciaDTO dto)
        {
            var entity = new VentaFarmacia
            {
                UsuarioId = dto.UsuarioId,
                MetodoPagoId = dto.MetodoPagoId,
                RecetaId = dto.RecetaId,
                PersonalMedicoId = dto.PersonalMedicoId,
                FechaVenta = dto.FechaVenta,
                Total = dto.Total,
                Estado = dto.Estado
            };
            await _repo.CrearAsync(entity);
        }
    }
}
