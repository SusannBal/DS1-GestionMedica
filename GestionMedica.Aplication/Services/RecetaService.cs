using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;
using GestionMedica.Aplication.DTOs;

namespace GestionMedica.Aplication.Services
{
    public class RecetaService
    {
        private readonly IRecetaRepository _repo;
        private readonly IDetalleRecetaRepository _detalleRepo;
        private readonly IConsultaRepository _consultaRepo;

        public RecetaService(IRecetaRepository repo, IDetalleRecetaRepository detalleRepo, IConsultaRepository consultaRepo)
        {
            _repo = repo;
            _detalleRepo = detalleRepo;
            _consultaRepo = consultaRepo;
        }

        public async Task<List<Receta>> ObtenerTodos() => await _repo.ObtenerTodosAsync();
        public async Task<Receta?> ObtenerPorId(int id) => await _repo.ObtenerPorIdAsync(id);

        public async Task<Receta> CrearConDetalles(CrearRecetaConDetalleDTO dto)
        {
            // Para simplificar el prototipo, lo vinculamos a AtencionMedicaId = 0 si no existe, 
            // pero lo trataremos como vinculado a la ConsultaID (usamos AtencionMedicaId como placeholder en el esquema actual)
            
            var entity = new Receta
            {
                AtencionMedicaId = 0, // Placeholder
                FechaEmision = dto.FechaEmision,
                IndicacionesGenerales = dto.IndicacionesGenerales
            };
            
            await _repo.CrearAsync(entity);

            foreach (var item in dto.Items)
            {
                var detalle = new DetalleReceta
                {
                    RecetaId = entity.Id,
                    MedicamentoId = item.MedicamentoId,
                    Dosis = item.Dosis,
                    Duracion = item.Duracion,
                    CantidadRecetada = item.CantidadRecetada
                };
                await _detalleRepo.CrearAsync(detalle);
            }
            
            return entity;
        }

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
