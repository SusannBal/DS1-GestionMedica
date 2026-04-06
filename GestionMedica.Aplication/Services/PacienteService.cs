using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using GestionMedica.Aplication.DTOs;
using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;

namespace GestionMedica.Aplication.Services
{
    public class PacienteService
    {
        private readonly IPacienteRepository _repo;
        private readonly IPersonaRepository _personaRepo;

        public PacienteService(IPacienteRepository repo, IPersonaRepository personaRepo)
        {
            _repo = repo;
            _personaRepo = personaRepo;
        }

        public async Task<List<Paciente>> ObtenerTodos(string? ci = null) => await _repo.ObtenerTodosAsync(ci);
        public async Task<List<Paciente>> ObtenerPorMedico(int medicoId) => await _repo.ObtenerPorMedicoAsync(medicoId);
        public async Task<Paciente?> ObtenerPorId(int id) => await _repo.ObtenerPorIdAsync(id);

        public async Task Crear(PacienteDTO dto)
        {
            if (dto.Persona != null && dto.PersonaId == 0)
            {
                var allPersonas = await _personaRepo.ObtenerTodosAsync();
                var existingPersona = allPersonas.FirstOrDefault(p => p.Ci == dto.Persona.Ci);
                
                if (existingPersona != null)
                {
                    dto.PersonaId = existingPersona.Id;
                }
                else
                {
                    var persona = new Persona
                    {
                        Nombre = dto.Persona.Nombre,
                        Apellido = dto.Persona.Apellido,
                        Ci = dto.Persona.Ci,
                        FechaNac = dto.Persona.FechaNac,
                        Direccion = dto.Persona.Direccion,
                        Telefono = dto.Persona.Telefono,
                        LugarNacimiento = dto.Persona.LugarNacimiento,
                        Email = dto.Persona.Email,
                        Genero = dto.Persona.Genero,
                        Ocupacion = dto.Persona.Ocupacion,
                        EstadoCivil = dto.Persona.EstadoCivil,
                        NivelEducativo = dto.Persona.NivelEducativo,
                        Religion = dto.Persona.Religion
                    };
                    await _personaRepo.CrearAsync(persona);
                    dto.PersonaId = persona.Id;
                }
            }

            var entity = new Paciente
            {
                PersonaId = dto.PersonaId,
                TipoSangre = dto.TipoSangre,
                Alergias = dto.Alergias,
                Antecedentes = dto.Antecedentes,
                ContactoEmergenciaNombre = dto.ContactoEmergenciaNombre,
                ContactoEmergenciaTelefono = dto.ContactoEmergenciaTelefono,
                HabitosToxicos = dto.HabitosToxicos,
                FechaRegistro = DateTime.UtcNow
            };
            await _repo.CrearAsync(entity);
        }

        public async Task Actualizar(int id, PacienteDTO dto)
        {
            var entity = await _repo.ObtenerPorIdAsync(id);
            if (entity != null)
            {
                entity.PersonaId = dto.PersonaId;
                entity.TipoSangre = dto.TipoSangre;
                entity.Alergias = dto.Alergias;
                entity.Antecedentes = dto.Antecedentes;
                entity.ContactoEmergenciaNombre = dto.ContactoEmergenciaNombre;
                entity.ContactoEmergenciaTelefono = dto.ContactoEmergenciaTelefono;
                entity.HabitosToxicos = dto.HabitosToxicos;
                await _repo.ActualizarAsync(entity);
            }
            else throw new Exception("Paciente no encontrado");
        }

        public async Task Eliminar(int id) => await _repo.EliminarAsync(id);
    }
}