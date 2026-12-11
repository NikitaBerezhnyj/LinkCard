using LinkCard.DTOs.Auth;
using LinkCard.DTOs.Users.Requests;
using LinkCard.Validation.Auth;
using LinkCard.Validation.Users;

namespace LinkCard.UnitTests;

public class ValidatorTests
{
    private static bool IsValid(UpdateUserRequest request) =>
        new UpdateUserRequestValidator().Validate(request).IsValid;

    private static UpdateLinkRequest Link(string url, string title = "Site", Guid? id = null) =>
        new() { Id = id, Title = title, Url = url };

    [Theory]
    [InlineData("abc", true)]
    [InlineData("first.last_2-x", true)]
    [InlineData("ab", false)]
    [InlineData("abcdefghijklmnopqrstuvwxyz1234567", false)]
    [InlineData("with space", false)]
    [InlineData("юзер", false)]
    [InlineData("me", false)]
    [InlineData("SEARCH", false)]
    public void Username_rules_apply_on_register_and_update(string username, bool valid)
    {
        var register = new RegisterRequest { Username = username, Email = "a@example.com", Password = "Passw0rd!" };

        Assert.Equal(valid, new RegisterRequestValidator().Validate(register).IsValid);
        Assert.Equal(valid, IsValid(new() { Username = username }));
    }

    [Theory]
    [InlineData("https://example.com/path?q=1", true)]
    [InlineData("http://example.com", true)]
    [InlineData("mailto:user@example.com", true)]
    [InlineData("tel:+380501234567", true)]
    [InlineData("tel:+1 (555) 123-45-67", true)]
    [InlineData("mailto:not-an-email", false)]
    [InlineData("tel:abc", false)]
    [InlineData("javascript:alert(1)", false)]
    [InlineData("ftp://example.com", false)]
    [InlineData("example.com", false)]
    [InlineData("", false)]
    public void Only_web_mail_and_phone_links_are_accepted(string url, bool valid) =>
        Assert.Equal(valid, IsValid(new() { Links = [Link(url)] }));

    [Theory]
    [InlineData("#fff", true)]
    [InlineData("#2c5f4a", true)]
    [InlineData("#2c5f4a80", true)]
    [InlineData("red", false)]
    [InlineData("#ggg", false)]
    [InlineData("#12345", false)]
    public void Colors_must_be_hex(string color, bool valid)
    {
        Assert.Equal(valid, IsValid(new() { Styles = new() { AccentColor = color } }));
        Assert.Equal(valid, IsValid(new() { Styles = new() { Background = new() { Color = color } } }));
        Assert.Equal(valid, IsValid(new() { Styles = new() { Background = new() { GradientColor = color } } }));
    }

    [Theory]
    [InlineData("#fff", true)]
    [InlineData("#17141f", true)]
    [InlineData("#17141f80", false)]
    [InlineData("red", false)]
    public void Card_color_must_be_opaque(string color, bool valid) =>
        Assert.Equal(valid, IsValid(new() { Styles = new() { CardColor = color } }));

    [Theory]
    [InlineData("fira", true)]
    [InlineData("piazzolla", true)]
    [InlineData("shantell", true)]
    [InlineData("unbounded", true)]
    [InlineData("var(--font-piazzolla), serif", false)]
    [InlineData("", false)]
    public void Only_card_fonts_are_accepted(string font, bool valid) =>
        Assert.Equal(valid, IsValid(new() { Styles = new() { Font = font } }));

    [Theory]
    [InlineData("draft", true)]
    [InlineData("neon", true)]
    [InlineData("grunge", false)]
    [InlineData("", false)]
    public void Only_card_layouts_are_accepted(string layout, bool valid) =>
        Assert.Equal(valid, IsValid(new() { Styles = new() { Layout = layout } }));

    [Theory]
    [InlineData(64, true)]
    [InlineData(65, false)]
    public void Display_name_is_limited(int length, bool valid) =>
        Assert.Equal(valid, IsValid(new() { DisplayName = new string('a', length) }));

    [Theory]
    [InlineData(280, true)]
    [InlineData(281, false)]
    public void Bio_is_limited(int length, bool valid) =>
        Assert.Equal(valid, IsValid(new() { Bio = new string('a', length) }));

    [Theory]
    [InlineData(20, true)]
    [InlineData(21, false)]
    public void Number_of_links_is_limited(int count, bool valid)
    {
        var links = Enumerable.Range(0, count).Select(_ => Link("https://example.com")).ToList();

        Assert.Equal(valid, IsValid(new() { Links = links }));
    }

    [Fact]
    public void Link_ids_must_not_repeat()
    {
        var id = Guid.NewGuid();

        Assert.False(IsValid(new() { Links = [Link("https://a.com", id: id), Link("https://b.com", id: id)] }));
    }

    [Theory]
    [InlineData("", false)]
    [InlineData("x", true)]
    public void Link_title_is_required(string title, bool valid) =>
        Assert.Equal(valid, IsValid(new() { Links = [Link("https://a.com", title)] }));

    [Theory]
    [InlineData("uk", true)]
    [InlineData("de", false)]
    public void Reset_email_language_must_have_a_template(string locale, bool valid)
    {
        var request = new ForgotPasswordRequest { Email = "a@example.com", Locale = locale };

        Assert.Equal(valid, new ForgotPasswordRequestValidator().Validate(request).IsValid);
    }

    [Theory]
    [InlineData("fr", true)]
    [InlineData("de", false)]
    public void Confirmation_email_language_must_have_a_template(string locale, bool valid)
    {
        var register = new RegisterRequest
        {
            Username = "alice", Email = "a@example.com", Password = "Passw0rd!", Locale = locale
        };
        var resend = new ResendConfirmationRequest { Email = "a@example.com", Locale = locale };

        Assert.Equal(valid, new RegisterRequestValidator().Validate(register).IsValid);
        Assert.Equal(valid, new ResendConfirmationRequestValidator().Validate(resend).IsValid);
        Assert.Equal(valid, IsValid(new() { Locale = locale }));
    }
}
