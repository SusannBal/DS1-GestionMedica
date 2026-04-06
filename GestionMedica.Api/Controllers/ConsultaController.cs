using System;
using System.IO;
using System.Linq;
using System.Threading.Tasks;
using GestionMedica.Aplication.DTOs;
using GestionMedica.Aplication.Services;
using Microsoft.AspNetCore.Mvc;

namespace GestionMedica.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ConsultaController : ControllerBase
    {
        private readonly ConsultaService _service;

        public ConsultaController(ConsultaService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<IActionResult> ObtenerTodos(
            [FromQuery] string? fecha = null, 
            [FromQuery] string? estado = null, 
            [FromQuery] int? pacienteId = null,
            [FromQuery] int? limit = null,
            [FromQuery] string? sort = null)
        {
            var result = await _service.ObtenerTodos();
            
            if (pacienteId.HasValue)
            {
                result = result.Where(c => c.PacienteId == pacienteId.Value).ToList();
            }

            if (!string.IsNullOrEmpty(fecha) && DateTime.TryParse(fecha, out var dFecha))
            {
                result = result.Where(c => c.FechaHora.Date == dFecha.Date).ToList();
            }
            
            if (!string.IsNullOrEmpty(estado))
            {
                result = result.Where(c => c.Estado.Equals(estado, StringComparison.OrdinalIgnoreCase)).ToList();
            }

            if (sort == "-fecha")
            {
                result = result.OrderByDescending(c => c.FechaHora).ToList();
            }

            if (limit.HasValue)
            {
                result = result.Take(limit.Value).ToList();
            }
            
            return Ok(result);
        }

        [HttpGet("medico/{medicoId}")]
        public async Task<IActionResult> ObtenerPorMedico(int medicoId, [FromQuery] string? fecha = null, [FromQuery] string? estado = null)
        {
            DateTime? dFecha = null;
            if (!string.IsNullOrEmpty(fecha) && DateTime.TryParse(fecha, out var d)) dFecha = d;
            
            var result = await _service.ObtenerPorMedico(medicoId, dFecha, estado);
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
        public async Task<IActionResult> Crear(ConsultaDTO dto)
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
        public async Task<IActionResult> Actualizar(int id, ConsultaDTO dto)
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

        [HttpPost("{id}/imagenes")]
        public async Task<IActionResult> SubirImagenes(int id, Microsoft.AspNetCore.Http.IFormFile file)
        {
            if (file == null || file.Length == 0) return BadRequest("Archivo no subido.");
            
            var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
            var permittedExtensions = new[] { ".jpg", ".jpeg", ".png", ".gif" };
            if (string.IsNullOrEmpty(extension) || !permittedExtensions.Contains(extension))
                return BadRequest("Formato no válido.");

            var folderPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "imagenes", "consultas", id.ToString());
            if (!Directory.Exists(folderPath))
            {
                Directory.CreateDirectory(folderPath);
            }

            var filePath = Path.Combine(folderPath, Guid.NewGuid().ToString() + extension);
            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            return Ok(new { Url = $"/imagenes/consultas/{id}/{Path.GetFileName(filePath)}" });
        }
    }
}