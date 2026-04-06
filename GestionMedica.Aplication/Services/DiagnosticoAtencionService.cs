using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using GestionMedica.Aplication.DTOs;
using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;

namespace GestionMedica.Aplication.Services
{
    public class DiagnosticoAtencionService
    {
        private readonly IDiagnosticoAtencionRepository _repo;

        public DiagnosticoAtencionService(IDiagnosticoAtencionRepository repo)
        {
            _repo = repo;
        }

        public async Task<List<DiagnosticoAtencion>> ObtenerTodos() => await _repo.ObtenerTodosAsync();
        public async Task<DiagnosticoAtencion?> ObtenerPorId(int id) => await _repo.ObtenerPorIdAsync(id);

        public async Task Crear(DiagnosticoAtencionDTO dto)
        {
            if (dto.AtencionMedicaId <= 0) throw new Exception("AtencionMedicaId inválido.");
            if (dto.DiagnosticoId <= 0) throw new Exception("DiagnosticoId inválido.");
            
            var entity = new DiagnosticoAtencion
            {
                AtencionMedicaId = dto.AtencionMedicaId,
                DiagnosticoId = dto.DiagnosticoId
            };
            await _repo.CrearAsync(entity);
        }

        public async Task Actualizar(int id, DiagnosticoAtencionDTO dto)
        {
            var entity = await _repo.ObtenerPorIdAsync(id);
            if (entity != null)
            {
                if (dto.AtencionMedicaId <= 0) throw new Exception("AtencionMedicaId inválido.");
                if (dto.DiagnosticoId <= 0) throw new Exception("DiagnosticoId inválido.");
                entity.AtencionMedicaId = dto.AtencionMedicaId;
                entity.DiagnosticoId = dto.DiagnosticoId;
                await _repo.ActualizarAsync(entity);
            }
            else throw new Exception("Registro no encontrado");
        }

        public async Task Eliminar(int id) => await _repo.EliminarAsync(id);
    }
}