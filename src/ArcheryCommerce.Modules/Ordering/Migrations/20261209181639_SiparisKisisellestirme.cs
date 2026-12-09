using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ArcheryCommerce.Ordering.Migrations;

/// <inheritdoc />
public partial class _20261209181639_SiparisKisisellestirme : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<string>(
            name: "Customization",
            schema: "ordering",
            table: "OrderLine",
            type: "character varying(1000)",
            maxLength: 1000,
            nullable: true);

        migrationBuilder.AddColumn<string>(
            name: "CustomizationJson",
            schema: "ordering",
            table: "OrderLine",
            type: "character varying(4000)",
            maxLength: 4000,
            nullable: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(
            name: "Customization",
            schema: "ordering",
            table: "OrderLine");

        migrationBuilder.DropColumn(
            name: "CustomizationJson",
            schema: "ordering",
            table: "OrderLine");
    }
}
