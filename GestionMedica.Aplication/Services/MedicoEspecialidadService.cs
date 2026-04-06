using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using GestionMedica.Aplication.DTOs;
using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;

namespace GestionMedica.Aplication.Services
{
    public class MedicoEspecialidadService
    {
        private readonly IMedicoEspecialidadRepository _repo;

        public MedicoEspecialidadService(IMedicoEspecialidadRepository repo)
        {
            _repo = repo;
        }

        public async Task<List<MedicoEspecialidad>> ObtenerTodos() => await _repo.ObtenerTodosAsync();
        public async Task<MedicoEspecialidad?> ObtenerPorId(int id) => await _repo.ObtenerPorIdAsync(id);

        public async Task Crear(MedicoEspecialidadDTO dto)
        {
            if (dto.EspecialidadId <= 0) throw new Exception("EspecialidadId inválido.");
            if (dto.PersonalMedicoId <= 0) throw new Exception("PersonalMedicoId inválido.");
            
            // Reemplazar especialidades existentes (Lógica de Especialidad Principal)
            var existentes = await _repo.ObtenerTodosAsync();
            var filtrados = existentes.FindAll(me => me.PersonalMedicoId == dto.PersonalMedicoId);
            
            foreach (var s in filtrados)
            {
                await _repo.EliminarAsync(s.Id);
            }

            var entity = new MedicoEspecialidad
            {
                EspecialidadId = dto.EspecialidadId,
                PersonalMedicoId = dto.PersonalMedicoId
            };
            await _repo.CrearAsync(entity);
        }

        public async Task Actualizar(int id, MedicoEspecialidadDTO dto)
        {
            var entity = await _repo.ObtenerPorIdAsync(id);
            if (entity != null)
            {
                if (dto.EspecialidadId <= 0) throw new Exception("EspecialidadId inválido.");
                if (dto.PersonalMedicoId <= 0) throw new Exception("PersonalMedicoId inválido.");
                entity.EspecialidadId = dto.EspecialidadId;
                entity.PersonalMedicoId = dto.PersonalMedicoId;
                await _repo.ActualizarAsync(entity);
            }
            else throw new Exception("Registro no encontrado");
        }

        public async Task Eliminar(int id) => await _repo.EliminarAsync(id);
    }
}