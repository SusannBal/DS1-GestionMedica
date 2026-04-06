import os

entities = [
    "Receta", "DetalleReceta", "Medicamento", "Lote", 
    "MovimientoInventario", "VentaFarmacia", "DetalleVentaFarmacia"
]

base_path = r"c:\Users\Susann\Documents\UPDS\7-SEMESTRE\DESARROLLO_DE_SISTEMAS\proy\GestionMedica"

for entity in entities:
    # 1. Interface
    interface_path = os.path.join(base_path, f"GestionMedica.Domain\Interfaces\I{entity}Repository.cs")
    with open(interface_path, "w") as f:
        f.write(f"""using System.Collections.Generic;
using System.Threading.Tasks;
using GestionMedica.Domain.Entities;

namespace GestionMedica.Domain.Interfaces
{{
    public interface I{entity}Repository
    {{
        Task<List<{entity}>> ObtenerTodosAsync();
        Task<{entity}?> ObtenerPorIdAsync(int id);
        Task CrearAsync({entity} entity);
        Task ActualizarAsync({entity} entity);
        Task EliminarAsync(int id);
    }}
}}
""")

    # 2. Repository
    repo_path = os.path.join(base_path, f"GestionMedica.Infrastructure\Repositories\{entity}Repository.cs")
    with open(repo_path, "w") as f:
        f.write(f"""using System.Collections.Generic;
using System.Threading.Tasks;
using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;
using GestionMedica.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace GestionMedica.Infrastructure.Repositories
{{
    public class {entity}Repository : I{entity}Repository
    {{
        private readonly GestionMedicaDbContext _context;

        public {entity}Repository(GestionMedicaDbContext context)
        {{
            _context = context;
        }}

        public async Task<List<{entity}>> ObtenerTodosAsync() => await _context.Set<{entity}>().ToListAsync();

        public async Task<{entity}?> ObtenerPorIdAsync(int id) => await _context.Set<{entity}>().FindAsync(id);

        public async Task CrearAsync({entity} entity)
        {{
            _context.Set<{entity}>().Add(entity);
            await _context.SaveChangesAsync();
        }}

        public async Task ActualizarAsync({entity} entity)
        {{
            _context.Set<{entity}>().Update(entity);
            await _context.SaveChangesAsync();
        }}

        public async Task EliminarAsync(int id)
        {{
            var entity = await _context.Set<{entity}>().FindAsync(id);
            if (entity != null)
            {{
                _context.Set<{entity}>().Remove(entity);
                await _context.SaveChangesAsync();
            }}
        }}
    }}
}}
""")

    # 3. Service
    service_path = os.path.join(base_path, f"GestionMedica.Aplication\Services\{entity}Service.cs")
    with open(service_path, "w") as f:
        f.write(f"""using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;
using GestionMedica.Aplication.DTOs;

namespace GestionMedica.Aplication.Services
{{
    public class {entity}Service
    {{
        private readonly I{entity}Repository _repo;

        public {entity}Service(I{entity}Repository repo)
        {{
            _repo = repo;
        }}

        public async Task<List<{entity}>> ObtenerTodos() => await _repo.ObtenerTodosAsync();

        public async Task<{entity}?> ObtenerPorId(int id) => await _repo.ObtenerPorIdAsync(id);
        
        // Basic map creation depending on DTO (To be extended)
    }}
}}
""")

    # 4. Controller
    controller_path = os.path.join(base_path, f"GestionMedica.Api\Controllers\{entity}Controller.cs")
    with open(controller_path, "w") as f:
        f.write(f"""using System;
using System.Threading.Tasks;
using GestionMedica.Aplication.Services;
using Microsoft.AspNetCore.Mvc;

namespace GestionMedica.Api.Controllers
{{
    [Route("api/[controller]")]
    [ApiController]
    public class {entity}Controller : ControllerBase
    {{
        private readonly {entity}Service _service;

        public {entity}Controller({entity}Service service)
        {{
            _service = service;
        }}

        [HttpGet]
        public async Task<IActionResult> ObtenerTodos()
        {{
            var result = await _service.ObtenerTodos();
            return Ok(result);
        }}

        [HttpGet("{{id}}")]
        public async Task<IActionResult> ObtenerPorId(int id)
        {{
            var result = await _service.ObtenerPorId(id);
            if (result == null) return NotFound();
            return Ok(result);
        }}
    }}
}}
""")
