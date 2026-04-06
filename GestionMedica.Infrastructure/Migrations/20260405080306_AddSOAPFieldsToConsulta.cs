using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace GestionMedica.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddSOAPFieldsToConsulta : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Analisis",
                table: "Consultas",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "EspecialidadDerivacion",
                table: "Consultas",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Imagenes",
                table: "Consultas",
                type: "jsonb",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "MotivoDerivacion",
                table: "Consultas",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Objetivo",
                table: "Consultas",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Plan",
                table: "Consultas",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Subjetivo",
                table: "Consultas",
                type: "text",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Analisis",
                table: "Consultas");

            migrationBuilder.DropColumn(
                name: "EspecialidadDerivacion",
                table: "Consultas");

            migrationBuilder.DropColumn(
                name: "Imagenes",
                table: "Consultas");

            migrationBuilder.DropColumn(
                name: "MotivoDerivacion",
                table: "Consultas");

            migrationBuilder.DropColumn(
                name: "Objetivo",
                table: "Consultas");

            migrationBuilder.DropColumn(
                name: "Plan",
                table: "Consultas");

            migrationBuilder.DropColumn(
                name: "Subjetivo",
                table: "Consultas");
        }
    }
}
