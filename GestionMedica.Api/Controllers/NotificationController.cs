using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;

namespace GestionMedica.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class NotificationController : ControllerBase
    {
        // Static list to simulate persistence of mockup notifications
        private static readonly List<NotificationMock> Notifications = new List<NotificationMock>();

        [HttpPost("whatsapp")]
        public async Task<IActionResult> EnviarWhatsApp([FromBody] WhatsAppRequest request)
        {
            if (string.IsNullOrEmpty(request.Telefono) || string.IsNullOrEmpty(request.Mensaje))
                return BadRequest("Teléfono y mensaje son obligatorios.");

            // MOCK WhatsApp integration
            await Task.Delay(500); // Simulando petición
            
            var newNotification = new NotificationMock
            {
                Id = Notifications.Count + 1,
                Telefono = request.Telefono,
                Mensaje = request.Mensaje,
                Fecha = DateTime.Now,
                Atendida = false
            };
            Notifications.Add(newNotification);

            return Ok(new { success = true, id = newNotification.Id, mensaje = $"Mensaje enviado correctamente a {request.Telefono}" });
        }

        [HttpGet("pendientes")]
        public IActionResult ObtenerPendientes()
        {
            var pendientes = Notifications.Where(n => !n.Atendida).OrderByDescending(n => n.Fecha).ToList();
            return Ok(pendientes);
        }

        [HttpPut("{id}/atendida")]
        public IActionResult MarcarAtendida(int id)
        {
            var notif = Notifications.FirstOrDefault(n => n.Id == id);
            if (notif == null) return NotFound("Notificación no encontrada.");
            
            notif.Atendida = true;
            return Ok(new { success = true });
        }
    }

    public class WhatsAppRequest
    {
        public string Telefono { get; set; } = string.Empty;
        public string Mensaje { get; set; } = string.Empty;
    }

    public class NotificationMock
    {
        public int Id { get; set; }
        public string Telefono { get; set; } = string.Empty;
        public string Mensaje { get; set; } = string.Empty;
        public DateTime Fecha { get; set; }
        public bool Atendida { get; set; }
    }
}
