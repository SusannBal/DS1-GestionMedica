using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using GestionMedica.Aplication.DTOs;
using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;

namespace GestionMedica.Aplication.Services
{
    public class DiagnosticoService
    {
        private readonly IDiagnosticoRepository _repo;

        public DiagnosticoService(IDiagnosticoRepository repo)
        {
            _repo = repo;
        }

        public async Task<List<Diagnostico>> ObtenerTodos() => await _repo.ObtenerTodosAsync();
        public async Task<Diagnostico?> ObtenerPorId(int id) => await _repo.ObtenerPorIdAsync(id);

        public async Task Crear(DiagnosticoDTO dto)
        {
            var entity = new Diagnostico
            {
                Descripcion = dto.Descripcion
            };
            await _repo.CrearAsync(entity);
        }

        public async Task Actualizar(int id, DiagnosticoDTO dto)
        {
            var entity = await _repo.ObtenerPorIdAsync(id);
            if (entity != null)
            {
                entity.Descripcion = dto.Descripcion;
                await _repo.ActualizarAsync(entity);
            }
            else throw new Exception("Registro no encontrado");
        }

        public async Task Eliminar(int id) => await _repo.EliminarAsync(id);
    }
}