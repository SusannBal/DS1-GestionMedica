using System;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.Threading.Tasks;
using GestionMedica.Aplication.DTOs;
using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;

namespace GestionMedica.Aplication.Services
{
    public class AuthService
    {
        private readonly IUsuarioRepository _usuarioRepo;
        private readonly IPersonaRepository _personaRepo;
        private readonly IRolRepository _rolRepo;
        private readonly IUsuarioRolRepository _usuarioRolRepo;
        private readonly IPersonalMedicoRepository _personalMedicoRepo;
        private readonly IConfiguration _config;

        public AuthService(IUsuarioRepository usuarioRepo, IPersonaRepository personaRepo, IRolRepository rolRepo, IUsuarioRolRepository usuarioRolRepo, IPersonalMedicoRepository personalMedicoRepo, IConfiguration config)
        {
            _usuarioRepo = usuarioRepo;
            _personaRepo = personaRepo;
            _rolRepo = rolRepo;
            _usuarioRolRepo = usuarioRolRepo;
            _personalMedicoRepo = personalMedicoRepo;
            _config = config;
        }

        public async Task<AuthResponseDTO?> LoginAsync(LoginDTO loginDto)
        {
            var usuarios = await _usuarioRepo.ObtenerTodosAsync();
            var usuario = usuarios.FirstOrDefault(u => u.Username == loginDto.Username && u.Password == loginDto.Password && u.Activo);

            if (usuario == null) return null;

            var usuarioRoles = await _usuarioRolRepo.ObtenerTodosAsync();
            var rolIds = usuarioRoles.Where(ur => ur.UsuarioId == usuario.Id).Select(ur => ur.RolId).ToList();
            
            var roles = await _rolRepo.ObtenerTodosAsync();
            var userRoles = roles.Where(r => rolIds.Contains(r.Id)).Select(r => r.Nombre).ToList();

            var persona = await _personaRepo.ObtenerPorIdAsync(usuario.PersonaId);
            var nombreCompleto = persona != null ? $"{persona.Nombre} {persona.Apellido}" : usuario.Username;

            var token = GenerarJwtToken(usuario, userRoles);

            var rolPrincipal = userRoles.FirstOrDefault() ?? "SinRol";
            // Normalizar a los nombres del prompt (PascalCase) PARA EL FRONTEND
            var rolNormalizado = rolPrincipal.ToUpper();
            var rolParaFront = rolNormalizado switch
            {
                "ADMINISTRADOR" => "Director",
                "DIRECTOR" => "Director",
                "ENCARGADO" => "Encargado",
                "MEDICO" => "Medico",
                "DOCTOR" => "Medico",
                "DOCTORA" => "Medico",
                "ENFERMERA" => "Enfermera",
                "ENFERMERO" => "Enfermera",
                "SECRETARIA" => "Secretaria",
                "RECEPCIONISTA" => "Recepcionista",
                "FARMACEUTICO" => "Farmaceutico",
                "FARMACEUTICA" => "Farmaceutico",
                _ => rolPrincipal // Mantener original si no hay match
            };

            return new AuthResponseDTO
            {
                Token = token,
                Username = usuario.Username,
                Nombre = nombreCompleto,
                UsuarioId = usuario.Id,
                Rol = rolParaFront,
                AccesoFinanzas = usuario.AccesoFinanzas,
                MedicoId = (await _personalMedicoRepo.ObtenerTodosAsync())
                    .FirstOrDefault(pm => pm.PersonaId == usuario.PersonaId)?.Id
            };
        }

        private string GenerarJwtToken(Usuario usuario, List<string> roles)
        {
            var jwtSettings = _config.GetSection("JwtSettings");
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSettings["SecretKey"] ?? ""));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var claims = new List<Claim>
            {
                new Claim(JwtRegisteredClaimNames.Sub, usuario.Id.ToString()),
                new Claim(JwtRegisteredClaimNames.UniqueName, usuario.Username),
                new Claim(ClaimTypes.NameIdentifier, usuario.Id.ToString())
            };

            foreach (var rol in roles)
            {
                claims.Add(new Claim(ClaimTypes.Role, rol));
            }

            var token = new JwtSecurityToken(
                issuer: jwtSettings["Issuer"],
                audience: jwtSettings["Audience"],
                claims: claims,
                expires: DateTime.UtcNow.AddMinutes(Convert.ToDouble(jwtSettings["ExpiryMinutes"])),
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}
