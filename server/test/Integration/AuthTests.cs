using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using LinkCard.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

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
        var account = await RegisterAsync(UniqueName());

        var forgot = await Client.PostAsJsonAsync("/auth/password/forgot", new { email = account.Email, locale = "uk" });
        Assert.Equal(HttpStatusCode.OK, forgot.StatusCode);

        var link = await EmailedLinkAsync(account.Email, "/reset-password", "Скидання пароля LinkCard");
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

    [Fact]
    public async Task Registration_emails_a_confirmation_link_and_signs_nobody_in()
    {
        var email = await RegisterUnconfirmedAsync(UniqueName());

        var link = await EmailedLinkAsync(email, "/confirm-email", "Confirm your LinkCard email");

        Assert.Equal(Uri.EscapeDataString(email), Query(link, "email"));
        Assert.True(Guid.TryParse(Query(link, "id"), out _));
    }

    [Fact]
    public async Task Unconfirmed_account_cannot_sign_in_and_stays_hidden()
    {
        var name = UniqueName();
        var email = await RegisterUnconfirmedAsync(name);

        var withPassword = await LoginAsync(email);
        var withWrongPassword = await LoginAsync(email, "Wrong-passw0rd");

        Assert.Equal("EmailNotConfirmed",
            (await ReadAsync(withPassword, HttpStatusCode.Unauthorized)).GetProperty("message").GetString());
        Assert.Equal("InvalidCredentials",
            (await ReadAsync(withWrongPassword, HttpStatusCode.Unauthorized)).GetProperty("message").GetString());
        Assert.Equal(HttpStatusCode.NotFound, (await Client.GetAsync($"/users/{name}")).StatusCode);
        Assert.Empty((await ReadAsync(await Client.GetAsync($"/users/search?username={name}"))).EnumerateArray());
    }

    [Fact]
    public async Task Emailed_link_confirms_the_address_and_signs_in_once()
    {
        var name = UniqueName();
        var email = await RegisterUnconfirmedAsync(name);
        var link = await EmailedLinkAsync(email, "/confirm-email");

        var first = await ConfirmAsync(link);
        var again = await ConfirmAsync(link);

        Assert.NotEmpty((await ReadAsync(first)).GetProperty("accessToken").GetString()!);
        Assert.Equal(HttpStatusCode.OK, again.StatusCode);
        Assert.Empty(await again.Content.ReadAsStringAsync());
        Assert.Equal(HttpStatusCode.OK, (await LoginAsync(email)).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await Client.GetAsync($"/users/{name}")).StatusCode);
    }

    [Fact]
    public async Task Confirmation_with_a_forged_token_is_rejected()
    {
        var email = await RegisterUnconfirmedAsync(UniqueName());
        var link = await EmailedLinkAsync(email, "/confirm-email");

        var response = await Client.PostAsJsonAsync("/auth/email/confirm/bm90LWEtdG9rZW4",
            new { id = Query(link, "id"), email });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await LoginAsync(email)).StatusCode);
    }

    [Fact]
    public async Task Accounts_that_never_confirm_are_deleted_after_a_day()
    {
        var stale = UniqueName();
        var fresh = UniqueName();
        var staleEmail = await RegisterUnconfirmedAsync(stale);
        var freshEmail = await RegisterUnconfirmedAsync(fresh);
        var confirmed = await RegisterAsync(UniqueName());

        using var scope = Api.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        await db.Database.ExecuteSqlRawAsync(
            """UPDATE "AspNetUsers" SET "CreatedAt" = now() - interval '2 days' WHERE "Email" = {0} OR "Id" = {1}""",
            staleEmail, Guid.Parse(confirmed.User.GetProperty("id").GetString()!));

        Assert.Equal(1, await UnconfirmedAccountCleaner.DeleteExpiredAsync(db));

        Assert.Equal("InvalidCredentials",
            (await ReadAsync(await LoginAsync(staleEmail), HttpStatusCode.Unauthorized)).GetProperty("message").GetString());
        Assert.Equal("EmailNotConfirmed",
            (await ReadAsync(await LoginAsync(freshEmail), HttpStatusCode.Unauthorized)).GetProperty("message").GetString());
        Assert.Equal(HttpStatusCode.OK, (await LoginAsync(confirmed.Email)).StatusCode);
    }

    [Fact]
    public async Task Confirmation_can_be_requested_again_only_while_it_is_pending()
    {
        var pending = await RegisterUnconfirmedAsync(UniqueName());
        var confirmed = (await RegisterAsync(UniqueName())).Email;

        foreach (var email in new[] { pending, confirmed, "nobody@example.com" })
        {
            var response = await Client.PostAsJsonAsync("/auth/email/resend", new { email, locale = "uk" });
            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        }

        // Registration already sent one in English; only the pending account gets the second one.
        Assert.Equal(2, (await MailToAsync(pending)).Length);
        Assert.Single(await MailToAsync(pending, "Підтвердіть пошту LinkCard"));
        Assert.Single(await MailToAsync(confirmed));
        Assert.Empty(await MailToAsync("nobody@example.com"));
    }

    [Fact]
    public async Task Password_reset_proves_the_inbox_and_confirms_the_address()
    {
        var email = await RegisterUnconfirmedAsync(UniqueName());
        await Client.PostAsJsonAsync("/auth/password/forgot", new { email, locale = "en" });
        var token = (await EmailedLinkAsync(email, "/reset-password")).Segments[^1];

        await Client.PostAsJsonAsync($"/auth/password/reset/{token}", new { email, newPassword = "N3w-password!" });

        Assert.Equal(HttpStatusCode.OK, (await LoginAsync(email, "N3w-password!")).StatusCode);
    }

    private Task<HttpResponseMessage> RefreshAsync(string refreshToken) =>
        Client.PostAsJsonAsync("/auth/refresh", new { refreshToken });

    private Task<HttpResponseMessage> ConfirmAsync(Uri link) =>
        Client.PostAsJsonAsync($"/auth/email/confirm/{link.Segments[^1]}",
            new { id = Query(link, "id"), email = Uri.UnescapeDataString(Query(link, "email")) });

    private static string Query(Uri link, string key) =>
        link.Query.TrimStart('?').Split('&').Select(pair => pair.Split('='))
            .First(pair => pair[0] == key)[1];
}
