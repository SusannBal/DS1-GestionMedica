using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using GestionMedica.Aplication.DTOs;
using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;

namespace GestionMedica.Aplication.Services
{
    public class ConsultaService
    {
        private readonly IConsultaRepository _repo;

        public ConsultaService(IConsultaRepository repo)
        {
            _repo = repo;
        }

        public async Task<List<Consulta>> ObtenerTodos() => await _repo.ObtenerTodosAsync();
        
        public async Task<List<Consulta>> ObtenerPorMedico(int medicoId, DateTime? fecha = null, string? estado = null)
        {
            var todas = await _repo.ObtenerTodosAsync();
            var query = todas.Where(c => c.PersonalMedicoId == medicoId);
            
            if (fecha.HasValue)
            {
                query = query.Where(c => c.FechaHora.Date == fecha.Value.Date);
            }
            
            if (!string.IsNullOrEmpty(estado))
            {
                query = query.Where(c => c.Estado.Equals(estado, StringComparison.OrdinalIgnoreCase));
            }

            return query.ToList();
        }

        public async Task<Consulta?> ObtenerPorId(int id) => await _repo.ObtenerPorIdAsync(id);

        public async Task Crear(ConsultaDTO dto)
        {
            if (dto.PacienteId <= 0) throw new Exception("PacienteId inválido.");
            if (dto.PersonalMedicoId <= 0) throw new Exception("PersonalMedicoId inválido.");
            if (dto.UsuarioId <= 0) throw new Exception("UsuarioId inválido.");
            if (dto.Precio < 0) throw new Exception("El precio no puede ser negativo.");
            
            var entity = new Consulta
            {
                PacienteId = dto.PacienteId,
                PersonalMedicoId = dto.PersonalMedicoId,
                UsuarioId = dto.UsuarioId,
                FechaHora = dto.FechaHora,
                Estado = dto.Estado,
                Precio = dto.Precio,
                Subjetivo = dto.Subjetivo,
                Objetivo = dto.Objetivo,
                Analisis = dto.Analisis,
                Plan = dto.Plan,
                EspecialidadDerivacion = dto.EspecialidadDerivacion,
                MotivoDerivacion = dto.MotivoDerivacion,
                Imagenes = dto.Imagenes
            };
            await _repo.CrearAsync(entity);
        }

        public async Task Actualizar(int id, ConsultaDTO dto)
        {
            var entity = await _repo.ObtenerPorIdAsync(id);
            if (entity != null)
            {
                // Regla crítica: Una vez atendida, no se puede editar (Lockdown)
                if (entity.Estado == "Atendido" && dto.Estado == "Atendido")
                {
                    // En el futuro aquí se implementaría la "Fe de Erratas"
                    throw new Exception("Esta consulta ya ha sido completada y no admite más ediciones clínicas.");
                }

                if (dto.PacienteId > 0) entity.PacienteId = dto.PacienteId;
                if (dto.PersonalMedicoId > 0) entity.PersonalMedicoId = dto.PersonalMedicoId;
                if (dto.UsuarioId > 0) entity.UsuarioId = dto.UsuarioId;
                if (dto.Precio >= 0) entity.Precio = dto.Precio;
                
                entity.Estado = dto.Estado;
                entity.FechaHora = dto.FechaHora;
                
                // Only update SOAP fields if NOT yet Atendido or if it's the transition to Atendido
                entity.Subjetivo = dto.Subjetivo;
                entity.Objetivo = dto.Objetivo;
                entity.Analisis = dto.Analisis;
                entity.Plan = dto.Plan;
                entity.EspecialidadDerivacion = dto.EspecialidadDerivacion;
                entity.MotivoDerivacion = dto.MotivoDerivacion;
                entity.Imagenes = dto.Imagenes;

                await _repo.ActualizarAsync(entity);
            }
            else throw new Exception("Registro no encontrado");
        }

        public async Task Eliminar(int id) => await _repo.EliminarAsync(id);
    }
}