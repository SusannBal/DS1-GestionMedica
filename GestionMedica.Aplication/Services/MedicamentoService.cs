using System.Linq;
using System.Collections.Generic;
using System.Threading.Tasks;
using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;
using GestionMedica.Aplication.DTOs;

namespace GestionMedica.Aplication.Services
{
    public class MedicamentoService
    {
        private readonly IMedicamentoRepository _repo;

        public MedicamentoService(IMedicamentoRepository repo)
        {
            _repo = repo;
        }

        public async Task<List<GestionMedica.Aplication.DTOs.MedicamentoDTO>> ObtenerTodos()
        {
            var medicamentos = await _repo.ObtenerTodosAsync();
            return medicamentos.Select(m => new GestionMedica.Aplication.DTOs.MedicamentoDTO
            {
                Id = m.Id,
                Nombre = m.Nombre,
                Presentacion = m.Presentacion,
                PrecioUnitario = m.PrecioUnitario,
                StockMinimo = m.StockMinimo,
                StockActual = m.Lotes.Sum(l => l.StockActual)
            }).ToList();
        }

        public async Task<Medicamento?> ObtenerPorId(int id) => await _repo.ObtenerPorIdAsync(id);

        public async Task<Medicamento> Crear(GestionMedica.Aplication.DTOs.MedicamentoDTO dto)
        {
            var entity = new Medicamento
            {
                Nombre = dto.Nombre,
                Presentacion = dto.Presentacion,
                PrecioUnitario = dto.PrecioUnitario,
                StockMinimo = dto.StockMinimo
            };
            await _repo.CrearAsync(entity);
            return entity;
        }

        public async Task Actualizar(int id, GestionMedica.Aplication.DTOs.MedicamentoDTO dto)
        {
            var entity = await _repo.ObtenerPorIdAsync(id);
            if (entity == null) throw new Exception("Medicamento no encontrado");

            entity.Nombre = dto.Nombre;
            entity.Presentacion = dto.Presentacion;
            entity.PrecioUnitario = dto.PrecioUnitario;
            entity.StockMinimo = dto.StockMinimo;

            await _repo.ActualizarAsync(entity);
        }

        public async Task Eliminar(int id) => await _repo.EliminarAsync(id);
        
        public async Task DescontarStock(int medicamentoId, int cantidad)
        {
            var medicamento = await _repo.ObtenerPorIdAsync(medicamentoId);
            if (medicamento == null) throw new Exception("Medicamento no encontrado");

            int totalDisponible = medicamento.Lotes.Sum(l => l.StockActual);
            if (totalDisponible < cantidad) throw new Exception($"Stock insuficiente. Disponible: {totalDisponible}, Requerido: {cantidad}");

            int restante = cantidad;
            // Ordenar por fecha de vencimiento (FIFO)
            var lotesDisponibles = medicamento.Lotes
                .Where(l => l.StockActual > 0)
                .OrderBy(l => l.FechaVencimiento)
                .ToList();

            foreach (var lote in lotesDisponibles)
            {
                if (restante <= 0) break;

                int aDescontar = Math.Min(lote.StockActual, restante);
                lote.StockActual -= aDescontar;
                restante -= aDescontar;

                // Aquí se debería crear un registro en MovimientoInventario
                // lote.MovimientosInventario.Add(new MovimientoInventario { ... });
            }

            await _repo.ActualizarAsync(medicamento);
        }
    }
}
