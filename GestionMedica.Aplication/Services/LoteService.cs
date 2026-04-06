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

        public async Task<Lote> Crear(LoteDTO dto)
        {
            var entity = new Lote
            {
                MedicamentoId = dto.MedicamentoId,
                CodigoLote = dto.CodigoLote,
                FechaVencimiento = dto.FechaVencimiento,
                CantidadInicial = dto.CantidadInicial,
                StockActual = dto.CantidadInicial, // The entire initial quantity is the current stock
                PrecioCompra = dto.PrecioCompra
            };
            await _repo.CrearAsync(entity);
            return entity;
        }

        public async Task Actualizar(int id, LoteDTO dto)
        {
            var entity = await _repo.ObtenerPorIdAsync(id);
            if (entity == null) throw new Exception("Lote no encontrado");

            entity.MedicamentoId = dto.MedicamentoId;
            entity.CodigoLote = dto.CodigoLote;
            entity.FechaVencimiento = dto.FechaVencimiento;
            entity.CantidadInicial = dto.CantidadInicial;
            entity.StockActual = dto.StockActual;
            entity.PrecioCompra = dto.PrecioCompra;

            await _repo.ActualizarAsync(entity);
        }

        public async Task Eliminar(int id) => await _repo.EliminarAsync(id);
    }
}
