using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace ArcheryCommerce.Catalog.Migrations;

/// <inheritdoc />
public partial class _20261209172430_AltKategoriVeRehber : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<int>(
            name: "ParentId",
            schema: "catalog",
            table: "Categories",
            type: "integer",
            nullable: true);

        migrationBuilder.CreateTable(
            name: "Guides",
            schema: "catalog",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                Slug = table.Column<string>(type: "character varying(160)", maxLength: 160, nullable: false),
                Title = table.Column<string>(type: "character varying(160)", maxLength: 160, nullable: false),
                Summary = table.Column<string>(type: "character varying(400)", maxLength: 400, nullable: false),
                Body = table.Column<string>(type: "character varying(20000)", maxLength: 20000, nullable: false),
                Motif = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                LinkUrl = table.Column<string>(type: "character varying(300)", maxLength: 300, nullable: true),
                LinkText = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: true),
                SortOrder = table.Column<int>(type: "integer", nullable: false),
                IsPublished = table.Column<bool>(type: "boolean", nullable: false),
                CreatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                UpdatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Guides", x => x.Id);
            });

        migrationBuilder.CreateIndex(
            name: "IX_Categories_ParentId",
            schema: "catalog",
            table: "Categories",
            column: "ParentId");

        migrationBuilder.CreateIndex(
            name: "IX_Guides_Slug",
            schema: "catalog",
            table: "Guides",
            column: "Slug",
            unique: true);

        migrationBuilder.AddForeignKey(
            name: "FK_Categories_Categories_ParentId",
            schema: "catalog",
            table: "Categories",
            column: "ParentId",
            principalSchema: "catalog",
            principalTable: "Categories",
            principalColumn: "Id",
            onDelete: ReferentialAction.Restrict);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropForeignKey(
            name: "FK_Categories_Categories_ParentId",
            schema: "catalog",
            table: "Categories");

        migrationBuilder.DropTable(
            name: "Guides",
            schema: "catalog");

        migrationBuilder.DropIndex(
            name: "IX_Categories_ParentId",
            schema: "catalog",
            table: "Categories");

        migrationBuilder.DropColumn(
            name: "ParentId",
            schema: "catalog",
            table: "Categories");
    }
}
