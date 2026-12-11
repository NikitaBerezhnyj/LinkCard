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

    public static readonly IReadOnlyDictionary<string, string> ConfirmEmailSubjects = new Dictionary<string, string>
    {
        ["en"] = "Confirm your LinkCard email",
        ["uk"] = "Підтвердіть пошту LinkCard",
        ["es"] = "Confirme su correo de LinkCard",
        ["fr"] = "Confirmez votre e-mail LinkCard"
    };

    public static string Render(string template, string locale, string link)
    {
        var path = Path.Combine(AppContext.BaseDirectory, "EmailTemplates", $"{template}.{locale}.html");
        return File.ReadAllText(path).Replace("{{Url}}", System.Net.WebUtility.HtmlEncode(link));
    }
}
