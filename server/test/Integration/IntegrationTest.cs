using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.RegularExpressions;
using LinkCard.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.DependencyInjection;

namespace LinkCard.IntegrationTests;

[Collection(ApiCollection.Name)]
public abstract class IntegrationTest(ApiFactory api) : IAsyncLifetime
{
    protected const string Password = "Passw0rd!";

    private static int lastAddress;

    protected ApiFactory Api { get; } = api;

    protected HttpClient Client { get; private set; } = null!;

    public async Task InitializeAsync()
    {
        Client = Api.CreateDefaultClient(new NewVisitorHandler());
        await Api.ResetDatabaseAsync();
    }

    public Task DisposeAsync() => Task.CompletedTask;

    protected record Account(string Email, string RefreshToken, HttpClient Client, JsonElement User);

    protected static string UniqueName() => $"t{Guid.NewGuid():N}"[..16];

    protected async Task<string> RegisterUnconfirmedAsync(string username = "alice")
    {
        var email = $"{username}@example.com";
        var response = await Client.PostAsJsonAsync("/auth/register", new { username, email, password = Password });
        Assert.Equal(HttpStatusCode.Accepted, response.StatusCode);
        return email;
    }

    // Signs up and confirms the address straight through the user manager; the emailed link has its own tests.
    protected async Task<Account> RegisterAsync(string username = "alice")
    {
        var email = await RegisterUnconfirmedAsync(username);

        using (var scope = Api.Services.CreateScope())
        {
            var users = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();
            var user = (await users.FindByEmailAsync(email))!;
            var confirmed = await users.ConfirmEmailAsync(user, await users.GenerateEmailConfirmationTokenAsync(user));
            Assert.True(confirmed.Succeeded);
        }

        var body = await ReadAsync(await LoginAsync(email));

        var client = Api.CreateDefaultClient(new NewVisitorHandler());
        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", body.GetProperty("accessToken").GetString());

        return new Account(email, body.GetProperty("refreshToken").GetString()!, client,
            body.GetProperty("user"));
    }

    protected Task<HttpResponseMessage> LoginAsync(string email, string password = Password) =>
        Client.PostAsJsonAsync("/auth/login", new { email, password });

    protected static async Task<JsonElement> ReadAsync(
        HttpResponseMessage response, HttpStatusCode expected = HttpStatusCode.OK)
    {
        var text = await response.Content.ReadAsStringAsync();
        Assert.True(response.StatusCode == expected, $"Expected {expected}, got {response.StatusCode}: {text}");
        return JsonDocument.Parse(text).RootElement;
    }

    protected async Task<JsonElement[]> MailToAsync(string email, string? subject = null)
    {
        var found = await Api.Mail.GetFromJsonAsync<JsonElement>(
            $"/api/v1/search?query={Uri.EscapeDataString($"to:{email}")}");
        return [.. found.GetProperty("messages").EnumerateArray()
            .Where(message => subject is null || message.GetProperty("Subject").GetString() == subject)];
    }

    protected async Task<Uri> EmailedLinkAsync(string email, string path, string? subject = null)
    {
        foreach (var message in await MailToAsync(email, subject))
        {
            var html = (await Api.Mail.GetFromJsonAsync<JsonElement>($"/api/v1/message/{message.GetProperty("ID").GetString()}"))
                .GetProperty("HTML").GetString()!;
            var match = Regex.Match(html, $"""href="({ApiFactory.Origin}{path}/[^"]+)""");
            if (match.Success)
                return new Uri(System.Net.WebUtility.HtmlDecode(match.Groups[1].Value));
        }

        throw new Xunit.Sdk.XunitException($"No email to {email} links to {path}.");
    }

    protected static string?[] Strings(JsonElement array, string property) =>
        [.. array.EnumerateArray().Select(item => item.GetProperty(property).GetString())];

    // Every request comes from its own address, so the rate limits only affect the test that pins one.
    private sealed class NewVisitorHandler : DelegatingHandler
    {
        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken ct)
        {
            if (!request.Headers.Contains("X-Forwarded-For"))
            {
                var n = Interlocked.Increment(ref lastAddress);
                request.Headers.Add("X-Forwarded-For", $"10.{n >> 16 & 255}.{n >> 8 & 255}.{n & 255}");
            }

            return base.SendAsync(request, ct);
        }
    }
}
