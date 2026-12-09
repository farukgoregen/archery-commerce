using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ArcheryCommerce.Catalog.Migrations;

/// <inheritdoc />
public partial class _20261209174045_KategoriFiltreAyari : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<string>(
            name: "FilterConfig",
            schema: "catalog",
            table: "Categories",
            type: "character varying(8000)",
            maxLength: 8000,
            nullable: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(
            name: "FilterConfig",
            schema: "catalog",
            table: "Categories");
    }
}
