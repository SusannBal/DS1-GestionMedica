using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using GestionMedica.Aplication.DTOs;
using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;

namespace GestionMedica.Aplication.Services
{
    public class TriajeService
    {
        private readonly ITriajeRepository _repo;
        private readonly IConsultaRepository _consultaRepo;

        public TriajeService(ITriajeRepository repo, IConsultaRepository consultaRepo)
        {
            _repo = repo;
            _consultaRepo = consultaRepo;
        }

        public async Task<List<Triaje>> ObtenerTodos() => await _repo.ObtenerTodosAsync();
        public async Task<Triaje?> ObtenerPorId(int id) => await _repo.ObtenerPorIdAsync(id);

        public async Task Crear(TriajeDTO dto)
        {
            if (dto.ConsultaId <= 0) throw new Exception("ConsultaId inválido.");
            if (dto.PersonalMedicoId <= 0) throw new Exception("PersonalMedicoId inválido.");
            
            // Relación 1:1, asegurarnos que la consulta exista:
            var consulta = await _consultaRepo.ObtenerPorIdAsync(dto.ConsultaId);
            if (consulta == null) throw new Exception("La consulta asociada no existe.");
            
            var entity = new Triaje
            {
                ConsultaId = dto.ConsultaId,
                PersonalMedicoId = dto.PersonalMedicoId,
                Presion = dto.Presion,
                Peso = dto.Peso,
                Talla = dto.Talla,
                IMC = dto.IMC,
                Saturacion = dto.Saturacion,
                FrecuenciaCardiaca = dto.FrecuenciaCardiaca,
                Temperatura = dto.Temperatura,
                Observaciones = dto.Observaciones,
                FechaHora = dto.FechaHora
            };
            await _repo.CrearAsync(entity);
        }

        public async Task Actualizar(int id, TriajeDTO dto)
        {
            var entity = await _repo.ObtenerPorIdAsync(id);
            if (entity != null)
            {
                if (dto.ConsultaId <= 0) throw new Exception("ConsultaId inválido.");
                if (dto.PersonalMedicoId <= 0) throw new Exception("PersonalMedicoId inválido.");

                entity.ConsultaId = dto.ConsultaId;
                entity.PersonalMedicoId = dto.PersonalMedicoId;
                entity.Presion = dto.Presion;
                entity.Peso = dto.Peso;
                entity.Talla = dto.Talla;
                entity.IMC = dto.IMC;
                entity.Saturacion = dto.Saturacion;
                entity.FrecuenciaCardiaca = dto.FrecuenciaCardiaca;
                entity.Temperatura = dto.Temperatura;
                entity.Observaciones = dto.Observaciones;
                entity.FechaHora = dto.FechaHora;
                
                await _repo.ActualizarAsync(entity);
            }
            else throw new Exception("Registro no encontrado");
        }

        public async Task Eliminar(int id) => await _repo.EliminarAsync(id);
    }
}