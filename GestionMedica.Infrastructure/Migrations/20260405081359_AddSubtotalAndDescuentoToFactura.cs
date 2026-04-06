using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace GestionMedica.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddSubtotalAndDescuentoToFactura : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<decimal>(
                name: "MontoDescuento",
                table: "Facturas",
                type: "numeric(10,2)",
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<decimal>(
                name: "MontoSubtotal",
                table: "Facturas",
                type: "numeric(10,2)",
                nullable: false,
                defaultValue: 0m);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "MontoDescuento",
                table: "Facturas");

            migrationBuilder.DropColumn(
                name: "MontoSubtotal",
                table: "Facturas");
        }
    }
}
