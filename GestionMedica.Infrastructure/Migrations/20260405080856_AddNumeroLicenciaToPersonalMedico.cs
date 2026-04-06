using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace GestionMedica.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddNumeroLicenciaToPersonalMedico : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "NumeroLicencia",
                table: "PersonalMedicos",
                type: "character varying(50)",
                maxLength: 50,
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "NumeroLicencia",
                table: "PersonalMedicos");
        }
    }
}
