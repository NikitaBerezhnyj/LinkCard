using System.Net;
using System.Net.Http.Json;
using System.Text.Json;

namespace LinkCard.IntegrationTests;

public class UserTests(ApiFactory api) : IntegrationTest(api)
{
    [Theory]
    [InlineData("GET")]
    [InlineData("PATCH")]
    [InlineData("DELETE")]
    public async Task Own_account_needs_a_token(string method)
    {
        var response = await Client.SendAsync(new HttpRequestMessage(new HttpMethod(method), "/users/me"));

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Profile_changes_show_on_the_public_card()
    {
        var account = await RegisterAsync();

        await UpdateAsync(account, new { username = "alice2", bio = "Hello", displayName = "Alice Liddell" });

        var card = await ReadAsync(await Client.GetAsync("/users/alice2"));
        Assert.Equal("Hello", card.GetProperty("bio").GetString());
        Assert.Equal("Alice Liddell", card.GetProperty("displayName").GetString());
        Assert.Equal(HttpStatusCode.NotFound, (await Client.GetAsync("/users/alice")).StatusCode);
    }

    [Fact]
    public async Task Changed_email_replaces_the_old_one_only_after_the_new_one_is_confirmed()
    {
        var account = await RegisterAsync(UniqueName());
        var newEmail = $"{UniqueName()}@example.com";

        var user = await UpdateAsync(account, new { email = newEmail, locale = "es" });

        Assert.Equal(account.Email, user.GetProperty("email").GetString());
        Assert.Equal(HttpStatusCode.OK, (await LoginAsync(account.Email)).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await LoginAsync(newEmail)).StatusCode);

        var link = await EmailedLinkAsync(newEmail, "/confirm-email", "Confirme su correo de LinkCard");
        var confirmed = await Client.PostAsJsonAsync($"/auth/email/confirm/{link.Segments[^1]}",
            new { id = account.User.GetProperty("id").GetString(), email = newEmail });

        Assert.Equal(HttpStatusCode.OK, confirmed.StatusCode);
        Assert.Empty(await confirmed.Content.ReadAsStringAsync());
        Assert.Equal(HttpStatusCode.OK, (await LoginAsync(newEmail)).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await LoginAsync(account.Email)).StatusCode);
    }

    [Fact]
    public async Task Display_name_can_be_cleared()
    {
        var account = await RegisterAsync();
        await UpdateAsync(account, new { displayName = "Alice Liddell" });

        var user = await UpdateAsync(account, new { displayName = "" });

        Assert.Equal("", user.GetProperty("displayName").GetString());
    }

    [Fact]
    public async Task Links_can_be_added_reordered_and_removed()
    {
        var account = await RegisterAsync();
        var added = await UpdateAsync(account, new
        {
            links = new[]
            {
                new { id = (string?)null, title = "A", url = "https://a.example.com" },
                new { id = (string?)null, title = "B", url = "https://b.example.com" },
                new { id = (string?)null, title = "C", url = "https://c.example.com" }
            }
        });
        var ids = Strings(added.GetProperty("links"), "id");

        await UpdateAsync(account, new
        {
            links = new[]
            {
                new { id = ids[2], title = "C", url = "https://c.example.com" },
                new { id = ids[0], title = "A renamed", url = "https://a.example.com" }
            }
        });

        var links = (await ReadAsync(await account.Client.GetAsync("/users/me"))).GetProperty("links");
        Assert.Equal(["C", "A renamed"], Strings(links, "title"));
        Assert.Equal([ids[2], ids[0]], Strings(links, "id"));
    }

    [Fact]
    public async Task Another_users_link_cannot_be_taken_over()
    {
        var victim = await RegisterAsync("victim");
        var attacker = await RegisterAsync("attacker");
        var victimLink = victim.User.GetProperty("links")[0].GetProperty("id").GetString();

        await UpdateAsync(attacker, new
        {
            links = new[] { new { id = victimLink, title = "Taken", url = "https://evil.example.com" } }
        });

        var links = (await ReadAsync(await Client.GetAsync("/users/victim"))).GetProperty("links");
        Assert.Equal([victimLink], Strings(links, "id"));
        Assert.Equal(["Email"], Strings(links, "title"));
    }

    [Fact]
    public async Task Style_changes_keep_the_untouched_settings()
    {
        var account = await RegisterAsync();

        await UpdateAsync(account, new
        {
            styles = new { layout = "neon", accentColor = "#112233", cardColor = "#17141f", background = new { type = "gradient", gradientColor = "#445566" } }
        });

        var styles = (await ReadAsync(await Client.GetAsync("/users/alice"))).GetProperty("styles");
        Assert.Equal("#112233", styles.GetProperty("accentColor").GetString());
        Assert.Equal("#17141f", styles.GetProperty("cardColor").GetString());
        Assert.Equal("neon", styles.GetProperty("layout").GetString());
        Assert.Equal("fira", styles.GetProperty("font").GetString());
        var background = styles.GetProperty("background");
        Assert.Equal("Gradient", background.GetProperty("type").GetString(), ignoreCase: true);
        Assert.Equal("#445566", background.GetProperty("gradientColor").GetString());
        Assert.Equal("#bfd8cc", background.GetProperty("color").GetString());
    }

    [Fact]
    public async Task Search_finds_part_of_a_name_ignoring_case()
    {
        await RegisterAsync("Marta");
        await RegisterAsync("martin");
        await RegisterAsync("bob");

        var found = await ReadAsync(await Client.GetAsync("/users/search?username=MART"));

        Assert.Equal(["Marta", "martin"], Strings(found, "username").Order(StringComparer.OrdinalIgnoreCase));
    }

    [Fact]
    public async Task Deleting_the_account_removes_the_card_and_ends_the_session()
    {
        var account = await RegisterAsync();

        var response = await account.Client.DeleteAsync("/users/me");

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await Client.GetAsync("/users/alice")).StatusCode);
        var refresh = await Client.PostAsJsonAsync("/auth/refresh", new { refreshToken = account.RefreshToken });
        Assert.Equal(HttpStatusCode.Unauthorized, refresh.StatusCode);
    }

    [Fact]
    public async Task Rejected_update_changes_nothing()
    {
        await RegisterAsync("bob");
        var account = await RegisterAsync();

        var response = await account.Client.PatchAsJsonAsync("/users/me",
            new { username = "alice2", email = "bob@example.com" });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await Client.GetAsync("/users/alice")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await Client.GetAsync("/users/alice2")).StatusCode);
    }

    [Theory]
    [InlineData("a_b", "a_b_user")]
    [InlineData("%25", "")]
    public async Task Search_treats_wildcard_characters_literally(string query, string expected)
    {
        await RegisterAsync("a_b_user");
        await RegisterAsync("axbyuser");

        var found = await ReadAsync(await Client.GetAsync($"/users/search?username={query}"));

        Assert.Equal(expected.Split(' ', StringSplitOptions.RemoveEmptyEntries), Strings(found, "username"));
    }

    private static async Task<JsonElement> UpdateAsync(Account account, object changes) =>
        await ReadAsync(await account.Client.PatchAsJsonAsync("/users/me", changes));
}
