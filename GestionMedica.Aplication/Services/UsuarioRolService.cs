using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using GestionMedica.Aplication.DTOs;
using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;

namespace GestionMedica.Aplication.Services
{
    public class UsuarioRolService
    {
        private readonly IUsuarioRolRepository _repo;

        public UsuarioRolService(IUsuarioRolRepository repo)
        {
            _repo = repo;
        }

        public async Task<List<UsuarioRol>> ObtenerTodos() => await _repo.ObtenerTodosAsync();
        public async Task<UsuarioRol?> ObtenerPorId(int id) => await _repo.ObtenerPorIdAsync(id);

        public async Task Crear(UsuarioRolDTO dto)
        {
            if (dto.UsuarioId <= 0) throw new Exception("UsuarioId inválido.");
            if (dto.RolId <= 0) throw new Exception("RolId inválido.");
            
            // Reemplazar roles existentes (Lógica de Rol Principal)
            var existentes = await _repo.ObtenerTodosAsync();
            var filtrados = existentes.FindAll(ur => ur.UsuarioId == dto.UsuarioId);
            
            foreach (var r in filtrados)
            {
                await _repo.EliminarAsync(r.Id);
            }

            var entity = new UsuarioRol
            {
                UsuarioId = dto.UsuarioId,
                RolId = dto.RolId
            };
            await _repo.CrearAsync(entity);
        }

        public async Task Actualizar(int id, UsuarioRolDTO dto)
        {
            var entity = await _repo.ObtenerPorIdAsync(id);
            if (entity != null)
            {
                if (dto.UsuarioId <= 0) throw new Exception("UsuarioId inválido.");
                if (dto.RolId <= 0) throw new Exception("RolId inválido.");
                entity.UsuarioId = dto.UsuarioId;
                entity.RolId = dto.RolId;
                await _repo.ActualizarAsync(entity);
            }
            else throw new Exception("Registro no encontrado");
        }

        public async Task Eliminar(int id) => await _repo.EliminarAsync(id);
    }
}