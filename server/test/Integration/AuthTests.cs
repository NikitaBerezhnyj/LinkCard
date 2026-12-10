using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace LinkCard.IntegrationTests;

public class AuthTests(ApiFactory api) : IntegrationTest(api)
{
    [Fact]
    public async Task Registration_creates_a_public_card_with_the_email_link()
    {
        var account = await RegisterAsync();

        var card = await ReadAsync(await Client.GetAsync("/users/alice"));

        Assert.Equal([$"mailto:{account.Email}"], Strings(card.GetProperty("links"), "url"));
    }

    [Theory]
    [InlineData("password1!", "PasswordRequiresUpper")]
    [InlineData("PASSWORD1!", "PasswordRequiresLower")]
    [InlineData("Password!!", "PasswordRequiresDigit")]
    [InlineData("Password11", "PasswordRequiresNonAlphanumeric")]
    public async Task Registration_rejects_weak_passwords(string password, string code)
    {
        var response = await Client.PostAsJsonAsync("/auth/register",
            new { username = "alice", email = "alice@example.com", password });

        var body = await ReadAsync(response, HttpStatusCode.BadRequest);
        Assert.Contains(code, body.GetProperty("errors").EnumerateArray().Select(e => e.GetString()));
    }

    [Theory]
    [InlineData("ALICE", "other@example.com", "DuplicateUserName")]
    [InlineData("other", "ALICE@example.com", "DuplicateEmail")]
    public async Task Registration_rejects_a_taken_name_or_email(string username, string email, string code)
    {
        await RegisterAsync();

        var response = await Client.PostAsJsonAsync("/auth/register", new { username, email, password = Password });

        var body = await ReadAsync(response, HttpStatusCode.BadRequest);
        Assert.Contains(code, body.GetProperty("errors").EnumerateArray().Select(e => e.GetString()));
    }

    [Fact]
    public async Task Login_returns_tokens_and_the_whole_card()
    {
        var account = await RegisterAsync();

        var body = await ReadAsync(await LoginAsync(account.Email));

        Assert.NotEmpty(body.GetProperty("accessToken").GetString()!);
        Assert.Single(body.GetProperty("user").GetProperty("links").EnumerateArray());
    }

    [Fact]
    public async Task Fifth_wrong_password_locks_the_account()
    {
        var account = await RegisterAsync();
        var messages = new List<string?>();

        for (var attempt = 1; attempt <= 5; attempt++)
            messages.Add(await Message(await LoginAsync(account.Email, "Wrong-passw0rd")));
        messages.Add(await Message(await LoginAsync(account.Email)));

        Assert.Equal(
            [.. Enumerable.Repeat("InvalidCredentials", 4), "LockedOut", "LockedOut"], messages);

        static async Task<string?> Message(HttpResponseMessage response) =>
            (await ReadAsync(response, HttpStatusCode.Unauthorized)).GetProperty("message").GetString();
    }

    [Fact]
    public async Task Refresh_replaces_the_token_and_the_old_one_stops_working()
    {
        var account = await RegisterAsync();

        var renewed = await ReadAsync(await RefreshAsync(account.RefreshToken));

        Assert.NotEqual(account.RefreshToken, renewed.GetProperty("refreshToken").GetString());
        Assert.Equal(HttpStatusCode.Unauthorized, (await RefreshAsync(account.RefreshToken)).StatusCode);
        Assert.Equal(HttpStatusCode.OK,
            (await RefreshAsync(renewed.GetProperty("refreshToken").GetString()!)).StatusCode);
    }

    [Fact]
    public async Task Logout_revokes_the_refresh_token()
    {
        var account = await RegisterAsync();

        var response = await Client.PostAsJsonAsync("/auth/logout", new { refreshToken = account.RefreshToken });

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await RefreshAsync(account.RefreshToken)).StatusCode);
    }

    [Fact]
    public async Task Emailed_link_sets_a_new_password_and_ends_old_sessions()
    {
        var account = await RegisterAsync($"reset{Guid.NewGuid():N}"[..20]);

        var forgot = await Client.PostAsJsonAsync("/auth/password/forgot", new { email = account.Email, locale = "uk" });
        Assert.Equal(HttpStatusCode.OK, forgot.StatusCode);

        var message = Assert.Single(await MailToAsync(account.Email));
        Assert.Equal("Скидання пароля LinkCard", message.GetProperty("Subject").GetString());

        var id = message.GetProperty("ID").GetString();
        var html = (await Api.Mail.GetFromJsonAsync<JsonElement>($"/api/v1/message/{id}")).GetProperty("HTML").GetString()!;
        var link = new Uri(Regex.Match(html, $"""href="({ApiFactory.Origin}/reset-password/[^"]+)""").Groups[1].Value);
        var token = link.Segments[^1];
        Assert.Equal($"?email={Uri.EscapeDataString(account.Email)}", link.Query);

        var reset = await Client.PostAsJsonAsync($"/auth/password/reset/{token}",
            new { email = account.Email, newPassword = "N3w-password!" });

        Assert.Equal(HttpStatusCode.OK, reset.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await RefreshAsync(account.RefreshToken)).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await LoginAsync(account.Email)).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await LoginAsync(account.Email, "N3w-password!")).StatusCode);
    }

    [Fact]
    public async Task Forgotten_password_does_not_reveal_unknown_emails()
    {
        var response = await Client.PostAsJsonAsync("/auth/password/forgot", new { email = "nobody@example.com" });

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Empty(await MailToAsync("nobody@example.com"));
    }

    [Fact]
    public async Task Reset_with_a_forged_token_is_rejected()
    {
        var account = await RegisterAsync();

        var response = await Client.PostAsJsonAsync("/auth/password/reset/bm90LWEtdG9rZW4",
            new { email = account.Email, newPassword = "N3w-password!" });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    private Task<HttpResponseMessage> RefreshAsync(string refreshToken) =>
        Client.PostAsJsonAsync("/auth/refresh", new { refreshToken });

    private async Task<JsonElement[]> MailToAsync(string email)
    {
        var found = await Api.Mail.GetFromJsonAsync<JsonElement>(
            $"/api/v1/search?query={Uri.EscapeDataString($"to:{email}")}");
        return [.. found.GetProperty("messages").EnumerateArray()];
    }
}
