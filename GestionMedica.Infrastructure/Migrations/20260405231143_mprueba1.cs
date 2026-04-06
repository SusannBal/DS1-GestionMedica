using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace GestionMedica.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class mprueba1 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "TotalPagado",
                table: "VentasFarmacia",
                newName: "Total");

            migrationBuilder.AddColumn<string>(
                name: "Estado",
                table: "VentasFarmacia",
                type: "character varying(50)",
                maxLength: 50,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<int>(
                name: "PersonalMedicoId",
                table: "VentasFarmacia",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "RecetaId",
                table: "VentasFarmacia",
                type: "integer",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_VentasFarmacia_PersonalMedicoId",
                table: "VentasFarmacia",
                column: "PersonalMedicoId");

            migrationBuilder.CreateIndex(
                name: "IX_VentasFarmacia_RecetaId",
                table: "VentasFarmacia",
                column: "RecetaId");

            migrationBuilder.AddForeignKey(
                name: "FK_VentasFarmacia_PersonalMedicos_PersonalMedicoId",
                table: "VentasFarmacia",
                column: "PersonalMedicoId",
                principalTable: "PersonalMedicos",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_VentasFarmacia_Recetas_RecetaId",
                table: "VentasFarmacia",
                column: "RecetaId",
                principalTable: "Recetas",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_VentasFarmacia_PersonalMedicos_PersonalMedicoId",
                table: "VentasFarmacia");

            migrationBuilder.DropForeignKey(
                name: "FK_VentasFarmacia_Recetas_RecetaId",
                table: "VentasFarmacia");

            migrationBuilder.DropIndex(
                name: "IX_VentasFarmacia_PersonalMedicoId",
                table: "VentasFarmacia");

            migrationBuilder.DropIndex(
                name: "IX_VentasFarmacia_RecetaId",
                table: "VentasFarmacia");

            migrationBuilder.DropColumn(
                name: "Estado",
                table: "VentasFarmacia");

            migrationBuilder.DropColumn(
                name: "PersonalMedicoId",
                table: "VentasFarmacia");

            migrationBuilder.DropColumn(
                name: "RecetaId",
                table: "VentasFarmacia");

            migrationBuilder.RenameColumn(
                name: "Total",
                table: "VentasFarmacia",
                newName: "TotalPagado");
        }
    }
}
