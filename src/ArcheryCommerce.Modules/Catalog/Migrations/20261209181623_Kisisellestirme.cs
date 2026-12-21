using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace ArcheryCommerce.Catalog.Migrations;

/// <inheritdoc />
public partial class _20261209181623_Kisisellestirme : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<string>(
            name: "Model3d",
            schema: "catalog",
            table: "Products",
            type: "character varying(40)",
            maxLength: 40,
            nullable: true);

        migrationBuilder.CreateTable(
            name: "ConfiguratorOptions",
            schema: "catalog",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                Model = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                Kind = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                Code = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: false),
                Label = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: false),
                Hex = table.Column<string>(type: "character varying(7)", maxLength: 7, nullable: true),
                DefaultColor = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: true),
                Price = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                SortOrder = table.Column<int>(type: "integer", nullable: false),
                IsActive = table.Column<bool>(type: "boolean", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_ConfiguratorOptions", x => x.Id);
                table.CheckConstraint("ck_configurator_price_nonnegative", "\"Price\" >= 0");
            });

        migrationBuilder.CreateIndex(
            name: "IX_ConfiguratorOptions_Model_Kind_Code",
            schema: "catalog",
            table: "ConfiguratorOptions",
            columns: new[] { "Model", "Kind", "Code" },
            unique: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "ConfiguratorOptions",
            schema: "catalog");

        migrationBuilder.DropColumn(
            name: "Model3d",
            schema: "catalog",
            table: "Products");
    }
}
