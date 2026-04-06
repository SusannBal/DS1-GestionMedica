using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using GestionMedica.Aplication.DTOs;
using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;

namespace GestionMedica.Aplication.Services
{
    public class UsuarioService
    {
        private readonly IUsuarioRepository _repo;

        public UsuarioService(IUsuarioRepository repo)
        {
            _repo = repo;
        }

        public async Task<List<Usuario>> ObtenerTodos() => await _repo.ObtenerTodosAsync();

        public async Task<Usuario?> ObtenerPorId(int id) => await _repo.ObtenerPorIdAsync(id);

        public async Task Crear(UsuarioDTO dto)
        {
            if (dto.PersonaId <= 0) throw new Exception("PersonaId inválido.");
            
            var entity = new Usuario
            {
                PersonaId = dto.PersonaId,
                Email = dto.Email,
                Username = dto.Username,
                Password = dto.Password,
                Activo = true,
                AccesoFinanzas = dto.AccesoFinanzas
            };
            await _repo.CrearAsync(entity);
        }

        public async Task Actualizar(int id, UsuarioDTO dto)
        {
            var entity = await _repo.ObtenerPorIdAsync(id);
            if (entity != null)
            {
                if (dto.PersonaId <= 0) throw new Exception("PersonaId inválido.");
                entity.PersonaId = dto.PersonaId;
                entity.Email = dto.Email;
                if (!string.IsNullOrEmpty(dto.Username)) entity.Username = dto.Username;
                if (!string.IsNullOrEmpty(dto.Password)) entity.Password = dto.Password;
                entity.AccesoFinanzas = dto.AccesoFinanzas;
                await _repo.ActualizarAsync(entity);
            }
            else throw new Exception("Registro no encontrado");
        }

        public async Task Eliminar(int id) => await _repo.EliminarAsync(id);
    }
}