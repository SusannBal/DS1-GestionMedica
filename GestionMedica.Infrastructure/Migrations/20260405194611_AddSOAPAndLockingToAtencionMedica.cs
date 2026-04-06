using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace GestionMedica.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddSOAPAndLockingToAtencionMedica : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "Tratamiento",
                table: "AtencionesMedicas",
                newName: "Subjetivo");

            migrationBuilder.RenameColumn(
                name: "Sintomas",
                table: "AtencionesMedicas",
                newName: "Plan");

            migrationBuilder.RenameColumn(
                name: "MotivoConsulta",
                table: "AtencionesMedicas",
                newName: "Objetivo");

            migrationBuilder.AddColumn<string>(
                name: "Avaluo",
                table: "AtencionesMedicas",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "FeDeErratas",
                table: "AtencionesMedicas",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsLocked",
                table: "AtencionesMedicas",
                type: "boolean",
                nullable: false,
                defaultValue: false);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Avaluo",
                table: "AtencionesMedicas");

            migrationBuilder.DropColumn(
                name: "FeDeErratas",
                table: "AtencionesMedicas");

            migrationBuilder.DropColumn(
                name: "IsLocked",
                table: "AtencionesMedicas");

            migrationBuilder.RenameColumn(
                name: "Subjetivo",
                table: "AtencionesMedicas",
                newName: "Tratamiento");

            migrationBuilder.RenameColumn(
                name: "Plan",
                table: "AtencionesMedicas",
                newName: "Sintomas");

            migrationBuilder.RenameColumn(
                name: "Objetivo",
                table: "AtencionesMedicas",
                newName: "MotivoConsulta");
        }
    }
}
