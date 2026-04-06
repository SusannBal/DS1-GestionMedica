using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace GestionMedica.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddAlergiasAndAntecedentesToPaciente : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Alergias",
                table: "Pacientes",
                type: "character varying(500)",
                maxLength: 500,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Antecedentes",
                table: "Pacientes",
                type: "character varying(1000)",
                maxLength: 1000,
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Alergias",
                table: "Pacientes");

            migrationBuilder.DropColumn(
                name: "Antecedentes",
                table: "Pacientes");
        }
    }
}
