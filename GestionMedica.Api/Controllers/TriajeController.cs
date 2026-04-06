using System;
using System.Linq;
using System.Threading.Tasks;
using GestionMedica.Aplication.DTOs;
using GestionMedica.Aplication.Services;
using Microsoft.AspNetCore.Mvc;

namespace GestionMedica.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class TriajeController : ControllerBase
    {
        private readonly TriajeService _service;

        public TriajeController(TriajeService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<IActionResult> ObtenerTodos(
            [FromQuery] int? consultaId = null,
            [FromQuery] int? pacienteId = null)
        {
            var result = await _service.ObtenerTodos();

            if (consultaId.HasValue)
                result = result.Where(t => t.ConsultaId == consultaId.Value).ToList();

            // pacienteId filter: requires joining through Consulta — done via loaded navigation
            // (the Triaje entity has ConsultaId; the frontend handles this filter client-side)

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

        [HttpPost]
        public async Task<IActionResult> Crear([FromBody] TriajeDTO dto)
        {
            if (!ModelState.IsValid)
            {
                var errors = string.Join(" | ", ModelState.Values.SelectMany(v => v.Errors).Select(e => e.ErrorMessage));
                return BadRequest($"Error de Validación: {errors}");
            }

            try
            {
                await _service.Crear(dto);
                return Ok(new { message = "Triaje registrado con éxito" });
            }
            catch (Exception ex)
            {
                // Devolver el mensaje exacto para depuración en el frontend
                return BadRequest(ex.Message);
            }
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Actualizar(int id, TriajeDTO dto)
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