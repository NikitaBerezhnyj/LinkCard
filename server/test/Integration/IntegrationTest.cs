using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;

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

    protected record Account(string Username, string Email, string RefreshToken, HttpClient Client, JsonElement User);

    protected async Task<Account> RegisterAsync(string username = "alice")
    {
        var email = $"{username}@example.com";
        var response = await Client.PostAsJsonAsync("/auth/register", new { username, email, password = Password });
        var body = await ReadAsync(response, HttpStatusCode.Created);

        var client = Api.CreateDefaultClient(new NewVisitorHandler());
        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", body.GetProperty("accessToken").GetString());

        return new Account(username, email, body.GetProperty("refreshToken").GetString()!, client,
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
