using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using GestionMedica.Aplication.DTOs;
using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;

namespace GestionMedica.Aplication.Services
{
    public class EspecialidadService
    {
        private readonly IEspecialidadRepository _repo;

        public EspecialidadService(IEspecialidadRepository repo)
        {
            _repo = repo;
        }

        public async Task<List<Especialidad>> ObtenerTodos() => await _repo.ObtenerTodosAsync();
        public async Task<Especialidad?> ObtenerPorId(int id) => await _repo.ObtenerPorIdAsync(id);

        public async Task Crear(EspecialidadDTO dto)
        {
            var entity = new Especialidad
            {
                Nombre = dto.Nombre,
                Descripcion = dto.Descripcion,
                TarifaBase = dto.TarifaBase,
                DuracionCita = dto.DuracionCita
            };
            await _repo.CrearAsync(entity);
        }

        public async Task Actualizar(int id, EspecialidadDTO dto)
        {
            var entity = await _repo.ObtenerPorIdAsync(id);
            if (entity != null)
            {
                entity.Nombre = dto.Nombre;
                entity.Descripcion = dto.Descripcion;
                entity.TarifaBase = dto.TarifaBase;
                entity.DuracionCita = dto.DuracionCita;
                await _repo.ActualizarAsync(entity);
            }
            else throw new Exception("Registro no encontrado");
        }

        public async Task Eliminar(int id) => await _repo.EliminarAsync(id);
    }
}