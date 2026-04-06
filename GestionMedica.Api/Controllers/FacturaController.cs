using System;
using System.Threading.Tasks;
using GestionMedica.Aplication.DTOs;
using GestionMedica.Aplication.Services;
using Microsoft.AspNetCore.Mvc;

namespace GestionMedica.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class FacturaController : ControllerBase
    {
        private readonly FacturaService _service;

        public FacturaController(FacturaService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<IActionResult> ObtenerTodos([FromQuery] string? fecha = null, [FromQuery] string? estado = null)
        {
            var result = await _service.ObtenerTodos();
            
            if (!string.IsNullOrEmpty(fecha) && DateTime.TryParse(fecha, out var dFecha))
            {
                result = result.Where(f => f.FechaEmision.Date == dFecha.Date).ToList();
            }
            
            if (!string.IsNullOrEmpty(estado))
            {
                result = result.Where(f => f.Estado.Equals(estado, StringComparison.OrdinalIgnoreCase)).ToList();
            }
            
            return Ok(result);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> ObtenerPorId(int id)
        {
            var result = await _service.ObtenerPorId(id);
            if (result == null)
            {
                return NotFound();
            }
            return Ok(result);
        }

        [HttpGet("resumen/{year}")]
        public async Task<IActionResult> ObtenerResumenMensual(int year)
        {
            var result = await _service.ObtenerResumenMensual(year);
            return Ok(result);
        }

        [HttpPost]
        public async Task<IActionResult> Crear(FacturaDTO dto)
        {
            try
            {
                await _service.Crear(dto);
                return Ok();
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Actualizar(int id, FacturaDTO dto)
        {
            try
            {
                await _service.Actualizar(id, dto);
                return NoContent();
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Eliminar(int id)
        {
            try
            {
                await _service.Eliminar(id);
                return NoContent();
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }
    }
}