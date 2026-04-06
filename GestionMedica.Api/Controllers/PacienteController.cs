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
    public class PacienteController : ControllerBase
    {
        private readonly PacienteService _service;

        public PacienteController(PacienteService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<IActionResult> ObtenerTodos([FromQuery] string? ci = null)
        {
            var result = await _service.ObtenerTodos(ci);
            return Ok(result);
        }

        [HttpGet("medico/{medicoId}")]
        public async Task<IActionResult> ObtenerPorMedico(int medicoId)
        {
            var result = await _service.ObtenerPorMedico(medicoId);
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
        public async Task<IActionResult> Crear(PacienteDTO dto)
        {
            try
            {
                await _service.Crear(dto);
                return Ok();
            }
            catch (Exception ex)
            {
                var msg = ex.Message;
                if (ex.InnerException != null) msg += " Inner: " + ex.InnerException.Message;
                return BadRequest(msg);
            }
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Actualizar(int id, PacienteDTO dto)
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

        [HttpPost("seed")]
        public async Task<IActionResult> Seed([FromServices] PersonaService personaService)
        {
            try
            {
                string[] bloodTypes = { "O+", "A-", "B+", "O-", "AB+", "O+", "A+", "B-", "AB-", "O+" };
                
                for (int i = 1; i <= 10; i++)
                {
                    var persona = new PersonaDTO
                    {
                        Nombre = $"PacienteDemo{i}",
                        Apellido = $"Prueba{i}",
                        Ci = $"123456{i}",
                        FechaNac = new DateOnly(1980 + i, i, 15),
                        Direccion = $"Av. Test #{i}",
                        Telefono = $"7000000{i}",
                        LugarNacimiento = "La Paz"
                    };
                    await personaService.Crear(persona);
                    
                    var todasPersonas = await personaService.ObtenerTodos();
                    var insertedPersona = todasPersonas.FirstOrDefault(p => p.Ci == persona.Ci);
                    
                    if (insertedPersona != null && insertedPersona.Id != null)
                    {
                        var paciente = new PacienteDTO
                        {
                            PersonaId = (int)insertedPersona.Id,
                            TipoSangre = bloodTypes[i - 1]
                        };
                        await _service.Crear(paciente);
                    }
                }
                return Ok("10 Registros de Pacientes Insertados Exitosamente!");
            }
            catch (Exception ex)
            {
                return BadRequest($"Fallo al insertar los 10 registros mock: {ex.Message}");
            }
        }
    }
}