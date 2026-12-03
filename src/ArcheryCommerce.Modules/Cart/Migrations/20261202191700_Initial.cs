using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace ArcheryCommerce.Cart.Migrations;

/// <inheritdoc />
public partial class _20261202191700_Initial : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.EnsureSchema(
            name: "cart");

        migrationBuilder.CreateTable(
            name: "Carts",
            schema: "cart",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                UserId = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                CreatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                UpdatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Carts", x => x.Id);
            });

        migrationBuilder.CreateTable(
            name: "CartLine",
            schema: "cart",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                CartId = table.Column<Guid>(type: "uuid", nullable: false),
                VariantId = table.Column<int>(type: "integer", nullable: false),
                Quantity = table.Column<int>(type: "integer", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_CartLine", x => x.Id);
                table.ForeignKey(
                    name: "FK_CartLine_Carts_CartId",
                    column: x => x.CartId,
                    principalSchema: "cart",
                    principalTable: "Carts",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateIndex(
            name: "IX_CartLine_CartId_VariantId",
            schema: "cart",
            table: "CartLine",
            columns: new[] { "CartId", "VariantId" },
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_Carts_UserId",
            schema: "cart",
            table: "Carts",
            column: "UserId");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "CartLine",
            schema: "cart");

        migrationBuilder.DropTable(
            name: "Carts",
            schema: "cart");
    }
}
