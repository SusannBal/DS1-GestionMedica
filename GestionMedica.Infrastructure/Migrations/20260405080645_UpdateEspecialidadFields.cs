using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace GestionMedica.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class UpdateEspecialidadFields : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Descripcion",
                table: "Especialidades",
                type: "character varying(255)",
                maxLength: 255,
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "DuracionCita",
                table: "Especialidades",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<decimal>(
                name: "TarifaBase",
                table: "Especialidades",
                type: "numeric",
                nullable: false,
                defaultValue: 0m);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Descripcion",
                table: "Especialidades");

            migrationBuilder.DropColumn(
                name: "DuracionCita",
                table: "Especialidades");

            migrationBuilder.DropColumn(
                name: "TarifaBase",
                table: "Especialidades");
        }
    }
}
