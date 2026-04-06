using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using GestionMedica.Aplication.DTOs;
using GestionMedica.Domain.Entities;
using GestionMedica.Domain.Interfaces;

namespace GestionMedica.Aplication.Services
{
    public class TriajeService
    {
        private readonly ITriajeRepository _repo;
        private readonly IConsultaRepository _consultaRepo;
        private readonly IUsuarioRepository _usuarioRepo;
        private readonly IPersonalMedicoRepository _personalRepo;

        public TriajeService(
            ITriajeRepository repo, 
            IConsultaRepository consultaRepo, 
            IUsuarioRepository usuarioRepo,
            IPersonalMedicoRepository personalRepo)
        {
            _repo = repo;
            _consultaRepo = consultaRepo;
            _usuarioRepo = usuarioRepo;
            _personalRepo = personalRepo;
        }

        public async Task<List<Triaje>> ObtenerTodos() => await _repo.ObtenerTodosAsync();
        public async Task<Triaje?> ObtenerPorId(int id) => await _repo.ObtenerPorIdAsync(id);

        public async Task Crear(TriajeDTO dto)
        {
            try 
            {
                int finalConsultaId = dto.ConsultaId;

                // VALIDACIÓN DE PERSONAL MÉDICO
                int finalPersonalId = dto.PersonalMedicoId;
                var personalExistente = finalPersonalId > 0 ? await _personalRepo.ObtenerPorIdAsync(finalPersonalId) : null;
                
                if (personalExistente == null)
                {
                    var todosLosMedicos = await _personalRepo.ObtenerTodosAsync();
                    var medicoAsignado = todosLosMedicos.FirstOrDefault();
                    if (medicoAsignado == null) throw new Exception("Error de configuración: No existe personal médico registrado en el sistema para firmar el triaje.");
                    finalPersonalId = medicoAsignado.Id;
                }

                if (finalConsultaId <= 0)
                {
                    if (dto.PacienteId > 0)
                    {
                        var citas = await _consultaRepo.ObtenerTodosAsync();
                        var citaPendiente = citas.FirstOrDefault(c => c.PacienteId == dto.PacienteId && c.Estado == "Pendiente");
                        
                        if (citaPendiente != null)
                        {
                            finalConsultaId = citaPendiente.Id;
                        }
                        else
                        {
                            var todosLosUsuarios = await _usuarioRepo.ObtenerTodosAsync();
                            var usuarioRespaldo = todosLosUsuarios.FirstOrDefault();
                            if (usuarioRespaldo == null) throw new Exception("Error interno: No hay usuarios de sistema para crear la consulta de triaje.");

                            var nuevaCita = new Consulta
                            {
                                PacienteId = dto.PacienteId.Value,
                                PersonalMedicoId = finalPersonalId,
                                UsuarioId = usuarioRespaldo.Id,
                                FechaHora = DateTime.Now,
                                Estado = "Pendiente",
                                Precio = 0
                            };
                            await _consultaRepo.CrearAsync(nuevaCita);
                            finalConsultaId = nuevaCita.Id;
                        }
                    }
                    else throw new Exception("Error: Se requiere Paciente o Consulta para registrar signos vitales.");
                }

                var triajeExistente = await _repo.ObtenerPorConsultaIdAsync(finalConsultaId);

                if (triajeExistente != null)
                {
                    triajeExistente.Presion = dto.Presion;
                    triajeExistente.Peso = dto.Peso;
                    triajeExistente.Talla = dto.Talla;
                    triajeExistente.IMC = dto.IMC;
                    triajeExistente.Saturacion = dto.Saturacion;
                    triajeExistente.FrecuenciaCardiaca = dto.FrecuenciaCardiaca;
                    triajeExistente.Temperatura = dto.Temperatura;
                    triajeExistente.Observaciones = dto.Observaciones;
                    triajeExistente.FechaHora = DateTime.Now;
                    triajeExistente.PersonalMedicoId = finalPersonalId;
                    
                    await _repo.ActualizarAsync(triajeExistente);
                }
                else 
                {
                    var entity = new Triaje
                    {
                        ConsultaId = finalConsultaId,
                        PersonalMedicoId = finalPersonalId,
                        Presion = dto.Presion,
                        Peso = dto.Peso,
                        Talla = dto.Talla,
                        IMC = dto.IMC,
                        Saturacion = dto.Saturacion,
                        FrecuenciaCardiaca = dto.FrecuenciaCardiaca,
                        Temperatura = dto.Temperatura,
                        Observaciones = dto.Observaciones,
                        FechaHora = dto.FechaHora
                    };
                    await _repo.CrearAsync(entity);
                }
            }
            catch (Exception ex)
            {
                // Capturar errores específicos de base de datos si es posible o relanzar con contexto
                if (ex.InnerException?.Message.Contains("overflow") == true || ex.Message.Contains("numeric field overflow"))
                    throw new Exception("Error: Los valores numéricos (IMC, Talla o Peso) exceden el límite permitido por el sistema.");
                
                throw new Exception(ex.Message);
            }
        }

        public async Task Actualizar(int id, TriajeDTO dto)
        {
            var entity = await _repo.ObtenerPorIdAsync(id);
            if (entity != null)
            {
                entity.ConsultaId = dto.ConsultaId > 0 ? dto.ConsultaId : entity.ConsultaId;
                entity.PersonalMedicoId = dto.PersonalMedicoId > 0 ? dto.PersonalMedicoId : entity.PersonalMedicoId;
                entity.Presion = dto.Presion;
                entity.Peso = dto.Peso;
                entity.Talla = dto.Talla;
                entity.IMC = dto.IMC;
                entity.Saturacion = dto.Saturacion;
                entity.FrecuenciaCardiaca = dto.FrecuenciaCardiaca;
                entity.Temperatura = dto.Temperatura;
                entity.Observaciones = dto.Observaciones;
                entity.FechaHora = dto.FechaHora;
                
                await _repo.ActualizarAsync(entity);
            }
            else throw new Exception("Registro no encontrado");
        }

        public async Task Eliminar(int id) => await _repo.EliminarAsync(id);
    }
}