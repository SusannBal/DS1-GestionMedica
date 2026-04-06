using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using GestionMedica.Aplication.DTOs;
using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;

namespace GestionMedica.Aplication.Services
{
    public class AtencionMedicaService
    {
        private readonly IAtencionMedicaRepository _repo;
        private readonly IConsultaRepository _consultaRepo;

        public AtencionMedicaService(IAtencionMedicaRepository repo, IConsultaRepository consultaRepo)
        {
            _repo = repo;
            _consultaRepo = consultaRepo;
        }

        public async Task<List<AtencionMedica>> ObtenerTodos() => await _repo.ObtenerTodosAsync();
        public async Task<AtencionMedica?> ObtenerPorId(int id) => await _repo.ObtenerPorIdAsync(id);

        public async Task Crear(AtencionMedicaDTO dto)
        {
            if (dto.ConsultaId <= 0) throw new Exception("ConsultaId inválido.");
            if (dto.PersonalMedicoId <= 0) throw new Exception("PersonalMedicoId inválido.");
            
            var consulta = await _consultaRepo.ObtenerPorIdAsync(dto.ConsultaId);
            if (consulta == null) throw new Exception("La consulta asociada no existe.");
            
            var entity = new AtencionMedica
            {
                ConsultaId = dto.ConsultaId,
                PersonalMedicoId = dto.PersonalMedicoId,
                Subjetivo = dto.Subjetivo,
                Objetivo = dto.Objetivo,
                Avaluo = dto.Avaluo,
                Plan = dto.Plan,
                FechaHora = dto.FechaHora,
                IsLocked = true // Bloqueo inmediato tras guardar inicial
            };
            await _repo.CrearAsync(entity);
        }

        public async Task Actualizar(int id, AtencionMedicaDTO dto)
        {
            var entity = await _repo.ObtenerPorIdAsync(id);
            if (entity != null)
            {
                if (entity.IsLocked)
                {
                    // Solo permitimos actualizar la Fe de Erratas
                    entity.FeDeErratas = dto.FeDeErratas;
                }
                else
                {
                    // Si por algún motivo no estaba bloqueado, permitimos edición completa y bloqueamos
                    entity.Subjetivo = dto.Subjetivo;
                    entity.Objetivo = dto.Objetivo;
                    entity.Avaluo = dto.Avaluo;
                    entity.Plan = dto.Plan;
                    entity.IsLocked = true;
                }
                
                await _repo.ActualizarAsync(entity);
            }
            else throw new Exception("Registro no encontrado");
        }

        public async Task Eliminar(int id) => await _repo.EliminarAsync(id);
    }
}