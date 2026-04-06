using System.ComponentModel.DataAnnotations;

namespace GestionMedica.Aplication.DTOs
{
    public class RecetaDetalleDTO
    {
        public int? Id { get; set; }
        
        [Required]
        public int RecetaId { get; set; }
        
        [Required]
        public string Medicamento { get; set; } = string.Empty;
        
        [Required]
        public string Dosis { get; set; } = string.Empty;
        
        public string? Frecuencia { get; set; }
        public int? DuracionDias { get; set; }
    }

    public class CrearRecetaConDetalleDTO
    {
        public int ConsultaId { get; set; }
        public DateTime FechaEmision { get; set; }
        public string? IndicacionesGenerales { get; set; }
        public List<RecetaItemDTO> Items { get; set; } = new List<RecetaItemDTO>();
    }

    public class RecetaItemDTO
    {
        public int MedicamentoId { get; set; }
        public string Dosis { get; set; } = string.Empty;
        public string Duracion { get; set; } = string.Empty;
        public int CantidadRecetada { get; set; }
    }
}
