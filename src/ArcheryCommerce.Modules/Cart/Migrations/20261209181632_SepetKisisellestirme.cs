using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ArcheryCommerce.Cart.Migrations;

/// <inheritdoc />
public partial class _20261209181632_SepetKisisellestirme : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropIndex(
            name: "IX_CartLine_CartId_VariantId",
            schema: "cart",
            table: "CartLine");

        migrationBuilder.AddColumn<string>(
            name: "Customization",
            schema: "cart",
            table: "CartLine",
            type: "character varying(4000)",
            maxLength: 4000,
            nullable: true);

        migrationBuilder.CreateIndex(
            name: "IX_CartLine_CartId_VariantId",
            schema: "cart",
            table: "CartLine",
            columns: new[] { "CartId", "VariantId" });
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropIndex(
            name: "IX_CartLine_CartId_VariantId",
            schema: "cart",
            table: "CartLine");

        migrationBuilder.DropColumn(
            name: "Customization",
            schema: "cart",
            table: "CartLine");

        migrationBuilder.CreateIndex(
            name: "IX_CartLine_CartId_VariantId",
            schema: "cart",
            table: "CartLine",
            columns: new[] { "CartId", "VariantId" },
            unique: true);
    }
}
