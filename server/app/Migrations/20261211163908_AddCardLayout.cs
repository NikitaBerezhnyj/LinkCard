using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LinkCard.Migrations
{
    /// <inheritdoc />
    public partial class AddCardLayout : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                UPDATE "AspNetUsers"
                SET "Styles" = "Styles" || jsonb_build_object('Layout', CASE "Styles" ->> 'Font'
                    WHEN 'piazzolla' THEN 'office'
                    WHEN 'shantell' THEN 'comic'
                    WHEN 'unbounded' THEN 'party'
                    ELSE 'draft'
                END);
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                UPDATE "AspNetUsers" SET "Styles" = "Styles" - 'Layout';
                """);
        }
    }
}
