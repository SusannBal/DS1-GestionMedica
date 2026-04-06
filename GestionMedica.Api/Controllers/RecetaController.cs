using System;
using System.Threading.Tasks;
using GestionMedica.Aplication.Services;
using GestionMedica.Aplication.DTOs;
using Microsoft.AspNetCore.Mvc;

namespace GestionMedica.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class RecetaController : ControllerBase
    {
        private readonly RecetaService _service;

        public RecetaController(RecetaService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<IActionResult> ObtenerTodos()
        {
            var result = await _service.ObtenerTodos();
            return Ok(result);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> ObtenerPorId(int id)
        {
            var result = await _service.ObtenerPorId(id);
            if (result == null) return NotFound();
            return Ok(result);
        }

        [HttpPost]
        public async Task<IActionResult> Crear(RecetaDTO dto)
        {
            try
            {
                var result = await _service.Crear(dto);
                return CreatedAtAction(nameof(ObtenerPorId), new { id = result.Id }, result);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPost("con-detalles")]
        public async Task<IActionResult> CrearConDetalles(CrearRecetaConDetalleDTO dto)
        {
            try
            {
                var result = await _service.CrearConDetalles(dto);
                return CreatedAtAction(nameof(ObtenerPorId), new { id = result.Id }, result);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }
    }
}
