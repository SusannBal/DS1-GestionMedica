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

        public async Task<List<MedicamentoDTO>> ObtenerTodos()
        {
            var medicamentos = await _repo.ObtenerTodosAsync();
            return medicamentos.Select(m => new MedicamentoDTO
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
