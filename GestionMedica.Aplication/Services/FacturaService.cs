using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using GestionMedica.Aplication.DTOs;
using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;

namespace GestionMedica.Aplication.Services
{
    public class FacturaService
    {
        private readonly IFacturaRepository _repo;
        private readonly IConsultaRepository _consultaRepo;

        public FacturaService(IFacturaRepository repo, IConsultaRepository consultaRepo)
        {
            _repo = repo;
            _consultaRepo = consultaRepo;
        }

        public async Task<List<Factura>> ObtenerTodos() => await _repo.ObtenerTodosAsync();
        public async Task<Factura?> ObtenerPorId(int id) => await _repo.ObtenerPorIdAsync(id);

        public async Task<object> ObtenerResumenMensual(int year)
        {
            var todas = await _repo.ObtenerTodosAsync();
            var filtradas = todas.Where(f => f.FechaEmision.Year == year && f.Estado == "Pagada").ToList();
            
            var resumen = filtradas
                .GroupBy(f => f.FechaEmision.Month)
                .Select(g => new {
                    Mes = g.Key,
                    TotalIngresos = g.Sum(f => f.MontoTotal),
                    CantidadFacturas = g.Count()
                })
                .OrderBy(r => r.Mes)
                .ToList();
                
            return resumen;
        }

        public async Task Crear(FacturaDTO dto)
        {
            if (dto.ConsultaId <= 0) throw new Exception("ConsultaId inválido.");
            if (dto.UsuarioId <= 0) throw new Exception("UsuarioId inválido.");
            if (dto.MetodoPagoId <= 0) throw new Exception("MetodoPagoId inválido.");
            
            var consulta = await _consultaRepo.ObtenerPorIdAsync(dto.ConsultaId);
            if (consulta == null) throw new Exception("La consulta asociada no existe.");
            
            var entity = new Factura
            {
                ConsultaId = dto.ConsultaId,
                UsuarioId = dto.UsuarioId,
                MetodoPagoId = dto.MetodoPagoId,
                RazonSocial = dto.RazonSocial,
                NitCi = dto.NitCi,
                MontoSubtotal = dto.MontoSubtotal,
                MontoDescuento = dto.MontoDescuento,
                MontoTotal = dto.MontoTotal,
                FechaEmision = dto.FechaEmision,
                NroFactura = dto.NroFactura,
                Estado = dto.Estado
            };
            await _repo.CrearAsync(entity);
        }

        public async Task Actualizar(int id, FacturaDTO dto)
        {
            var entity = await _repo.ObtenerPorIdAsync(id);
            if (entity != null)
            {
                entity.ConsultaId = dto.ConsultaId;
                entity.UsuarioId = dto.UsuarioId;
                entity.MetodoPagoId = dto.MetodoPagoId;
                entity.RazonSocial = dto.RazonSocial;
                entity.NitCi = dto.NitCi;
                entity.MontoSubtotal = dto.MontoSubtotal;
                entity.MontoDescuento = dto.MontoDescuento;
                entity.MontoTotal = dto.MontoTotal;
                entity.FechaEmision = dto.FechaEmision;
                entity.NroFactura = dto.NroFactura;
                entity.Estado = dto.Estado;
                
                await _repo.ActualizarAsync(entity);
            }
            else throw new Exception("Registro no encontrado");
        }

        public async Task Eliminar(int id) => await _repo.EliminarAsync(id);

        public async Task AplicarDescuento(int id, decimal montoDescuento)
        {
             var entity = await _repo.ObtenerPorIdAsync(id);
             if (entity != null)
             {
                 entity.MontoDescuento = montoDescuento;
                 entity.MontoTotal = entity.MontoSubtotal - montoDescuento;
                 await _repo.ActualizarAsync(entity);
             }
        }
    }
}