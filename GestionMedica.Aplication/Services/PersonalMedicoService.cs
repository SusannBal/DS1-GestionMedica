using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using GestionMedica.Aplication.DTOs;
using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;

namespace GestionMedica.Aplication.Services
{
    public class PersonalMedicoService
    {
        private readonly IPersonalMedicoRepository _repo;

        public PersonalMedicoService(IPersonalMedicoRepository repo)
        {
            _repo = repo;
        }

        public async Task<List<PersonalMedico>> ObtenerTodos() => await _repo.ObtenerTodosAsync();
        public async Task<PersonalMedico?> ObtenerPorId(int id) => await _repo.ObtenerPorIdAsync(id);

        public async Task Crear(PersonalMedicoDTO dto)
        {
            if (dto.PersonaId <= 0) throw new Exception("PersonaId inválido.");
            if (dto.AniosExperiencia < 0) throw new Exception("Años de experiencia no puede ser negativo.");
            
            var entity = new PersonalMedico
            {
                PersonaId = dto.PersonaId,
                AniosExperiencia = dto.AniosExperiencia,
                Horario = dto.Horario,
                NumeroLicencia = dto.NumeroLicencia
            };
            await _repo.CrearAsync(entity);
        }

        public async Task Actualizar(int id, PersonalMedicoDTO dto)
        {
            var entity = await _repo.ObtenerPorIdAsync(id);
            if (entity != null)
            {
                if (dto.PersonaId <= 0) throw new Exception("PersonaId inválido.");
                if (dto.AniosExperiencia < 0) throw new Exception("Años de experiencia no puede ser negativo.");
                entity.PersonaId = dto.PersonaId;
                entity.AniosExperiencia = dto.AniosExperiencia;
                entity.Horario = dto.Horario;
                entity.NumeroLicencia = dto.NumeroLicencia;
                await _repo.ActualizarAsync(entity);
            }
            else throw new Exception("Registro no encontrado");
        }

        public async Task Eliminar(int id) => await _repo.EliminarAsync(id);
    }
}