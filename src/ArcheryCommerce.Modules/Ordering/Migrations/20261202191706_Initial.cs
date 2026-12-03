using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace ArcheryCommerce.Ordering.Migrations;

/// <inheritdoc />
public partial class _20261202191706_Initial : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.EnsureSchema(
            name: "ordering");

        migrationBuilder.CreateTable(
            name: "Orders",
            schema: "ordering",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                Number = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                UserId = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                Email = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: false),
                Address_FullName = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                Address_Phone = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                Address_Line1 = table.Column<string>(type: "character varying(300)", maxLength: 300, nullable: false),
                Address_District = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: false),
                Address_City = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: false),
                Address_PostalCode = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: true),
                Status = table.Column<int>(type: "integer", nullable: false),
                Subtotal = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                ShippingFee = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                Total = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                CustomerNote = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                TrackingNumber = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                TermsAcceptedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                TermsVersion = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                CreatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                UpdatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Orders", x => x.Id);
            });

        migrationBuilder.CreateTable(
            name: "OrderLine",
            schema: "ordering",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                OrderId = table.Column<int>(type: "integer", nullable: false),
                VariantId = table.Column<int>(type: "integer", nullable: false),
                ProductId = table.Column<int>(type: "integer", nullable: false),
                ProductName = table.Column<string>(type: "character varying(160)", maxLength: 160, nullable: false),
                ProductSlug = table.Column<string>(type: "character varying(160)", maxLength: 160, nullable: false),
                VariantLabel = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                Sku = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                UnitPrice = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                Quantity = table.Column<int>(type: "integer", nullable: false),
                LineTotal = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                ArtKind = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                ArtColor = table.Column<string>(type: "character varying(9)", maxLength: 9, nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_OrderLine", x => x.Id);
                table.ForeignKey(
                    name: "FK_OrderLine_Orders_OrderId",
                    column: x => x.OrderId,
                    principalSchema: "ordering",
                    principalTable: "Orders",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "OrderStatusChange",
            schema: "ordering",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                OrderId = table.Column<int>(type: "integer", nullable: false),
                From = table.Column<int>(type: "integer", nullable: false),
                To = table.Column<int>(type: "integer", nullable: false),
                ChangedBy = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: false),
                ChangedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_OrderStatusChange", x => x.Id);
                table.ForeignKey(
                    name: "FK_OrderStatusChange_Orders_OrderId",
                    column: x => x.OrderId,
                    principalSchema: "ordering",
                    principalTable: "Orders",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateIndex(
            name: "IX_OrderLine_OrderId",
            schema: "ordering",
            table: "OrderLine",
            column: "OrderId");

        migrationBuilder.CreateIndex(
            name: "IX_Orders_Email",
            schema: "ordering",
            table: "Orders",
            column: "Email");

        migrationBuilder.CreateIndex(
            name: "IX_Orders_Number",
            schema: "ordering",
            table: "Orders",
            column: "Number",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_Orders_Status_CreatedAt",
            schema: "ordering",
            table: "Orders",
            columns: new[] { "Status", "CreatedAt" });

        migrationBuilder.CreateIndex(
            name: "IX_Orders_UserId",
            schema: "ordering",
            table: "Orders",
            column: "UserId");

        migrationBuilder.CreateIndex(
            name: "IX_OrderStatusChange_OrderId",
            schema: "ordering",
            table: "OrderStatusChange",
            column: "OrderId");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "OrderLine",
            schema: "ordering");

        migrationBuilder.DropTable(
            name: "OrderStatusChange",
            schema: "ordering");

        migrationBuilder.DropTable(
            name: "Orders",
            schema: "ordering");
    }
}
