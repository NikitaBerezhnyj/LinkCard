using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LinkCard.Migrations
{
    /// <inheritdoc />
    public partial class AddDisplayNameAndCardColor : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "DisplayName",
                table: "AspNetUsers",
                type: "character varying(64)",
                maxLength: 64,
                nullable: true);

            migrationBuilder.Sql("""
                UPDATE "AspNetUsers"
                SET "Styles" = "Styles"
                    || '{"Font": "fira", "AccentColor": "#12211c", "CardColor": "#ffffff"}'
                    || jsonb_build_object('Background', "Styles" -> 'Background' || '{"Color": "#bfd8cc"}');
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "DisplayName",
                table: "AspNetUsers");
        }
    }
}
