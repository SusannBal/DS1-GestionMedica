using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using GestionMedica.Aplication.DTOs;
using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;

namespace GestionMedica.Aplication.Services
{
    public class MetodoPagoService
    {
        private readonly IMetodoPagoRepository _repo;

        public MetodoPagoService(IMetodoPagoRepository repo)
        {
            _repo = repo;
        }

        public async Task<List<MetodoPago>> ObtenerTodos() => await _repo.ObtenerTodosAsync();
        public async Task<MetodoPago?> ObtenerPorId(int id) => await _repo.ObtenerPorIdAsync(id);

        public async Task Crear(MetodoPagoDTO dto)
        {
            var entity = new MetodoPago
            {
                Nombre = dto.Nombre,
                Descripcion = dto.Descripcion,
                Estado = dto.Estado
            };
            await _repo.CrearAsync(entity);
        }

        public async Task Actualizar(int id, MetodoPagoDTO dto)
        {
            var entity = await _repo.ObtenerPorIdAsync(id);
            if (entity != null)
            {
                entity.Nombre = dto.Nombre;
                entity.Descripcion = dto.Descripcion;
                entity.Estado = dto.Estado;
                await _repo.ActualizarAsync(entity);
            }
            else throw new Exception("Registro no encontrado");
        }

        public async Task Eliminar(int id) => await _repo.EliminarAsync(id);
    }
}