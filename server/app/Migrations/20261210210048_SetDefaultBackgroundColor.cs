using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LinkCard.Migrations
{
    /// <inheritdoc />
    public partial class SetDefaultBackgroundColor : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                UPDATE "AspNetUsers"
                SET "Styles" = jsonb_set("Styles", '{Background,Color}', '"#f6f1e6"')
                WHERE "Styles" -> 'Background' ->> 'Color' IS NULL;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {

        }
    }
}
