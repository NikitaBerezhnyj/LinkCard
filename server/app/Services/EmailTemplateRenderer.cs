namespace LinkCard.Services;

public static class EmailTemplateRenderer
{
    public static readonly IReadOnlyDictionary<string, string> PasswordResetSubjects = new Dictionary<string, string>
    {
        ["en"] = "Reset your LinkCard password",
        ["uk"] = "Скидання пароля LinkCard",
        ["es"] = "Restablezca su contraseña de LinkCard",
        ["fr"] = "Réinitialisez votre mot de passe LinkCard"
    };

    public static string RenderPasswordReset(string locale, string resetLink)
    {
        var path = Path.Combine(AppContext.BaseDirectory, "EmailTemplates", $"PasswordReset.{locale}.html");
        return File.ReadAllText(path).Replace("{{ResetUrl}}", resetLink);
    }
}
