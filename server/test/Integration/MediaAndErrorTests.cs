using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using SkiaSharp;

namespace LinkCard.IntegrationTests;

public class MediaAndErrorTests(ApiFactory api) : IntegrationTest(api)
{
    private static readonly HttpClient Browser = new();

    [Theory]
    [InlineData("avatar", "avatarUrl")]
    [InlineData("background", "backgroundUrl")]
    public async Task Uploaded_image_is_public_and_replaces_the_previous_one(string kind, string property)
    {
        var account = await RegisterAsync();

        var first = (await ReadAsync(await UploadAsync(account, kind, Png()))).GetProperty(property).GetString();
        Assert.Equal(HttpStatusCode.OK, (await Browser.GetAsync(first)).StatusCode);

        var second = (await ReadAsync(await UploadAsync(account, kind, Png()))).GetProperty(property).GetString();

        Assert.NotEqual(first, second);
        Assert.Equal(HttpStatusCode.OK, (await Browser.GetAsync(second)).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await Browser.GetAsync(first)).StatusCode);
    }

    [Fact]
    public async Task Deleting_the_account_removes_its_images()
    {
        var account = await RegisterAsync();
        var avatar = (await ReadAsync(await UploadAsync(account, "avatar", Png())))
            .GetProperty("avatarUrl").GetString();
        var background = (await ReadAsync(await UploadAsync(account, "background", Png())))
            .GetProperty("backgroundUrl").GetString();

        await account.Client.DeleteAsync("/users/me");

        Assert.Equal(HttpStatusCode.NotFound, (await Browser.GetAsync(avatar)).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await Browser.GetAsync(background)).StatusCode);
    }

    [Theory]
    [InlineData("text/plain")]
    [InlineData("image/png")]
    public async Task Upload_of_a_non_image_is_rejected(string declaredType)
    {
        var account = await RegisterAsync();

        var response = await UploadAsync(account, "avatar", "not an image"u8.ToArray(), declaredType);

        var body = await ReadAsync(response, HttpStatusCode.BadRequest);
        Assert.Equal("UnsupportedImage", body.GetProperty("message").GetString());
    }

    [Fact]
    public async Task Upload_over_ten_megabytes_is_rejected()
    {
        var account = await RegisterAsync();

        var response = await UploadAsync(account, "avatar", new byte[10 * 1024 * 1024 + 1]);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Unknown_card_is_not_found()
    {
        var response = await Client.GetAsync("/users/nobody");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Invalid_input_names_the_field()
    {
        var account = await RegisterAsync();

        var response = await account.Client.PatchAsJsonAsync("/users/me", new { bio = new string('a', 281) });

        var body = await ReadAsync(response, HttpStatusCode.BadRequest);
        Assert.True(body.GetProperty("errors").TryGetProperty("Bio", out _));
    }

    [Fact]
    public async Task Unknown_json_field_is_rejected()
    {
        var account = await RegisterAsync();

        var response = await account.Client.PatchAsJsonAsync("/users/me", new { avatarKey = "avatars/other.webp" });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Sixth_login_attempt_from_one_address_is_limited()
    {
        var statuses = new List<HttpStatusCode>();

        for (var attempt = 1; attempt <= 6; attempt++)
        {
            var request = new HttpRequestMessage(HttpMethod.Post, "/auth/login")
            {
                Content = JsonContent.Create(new { email = "nobody@example.com", password = Password })
            };
            request.Headers.Add("X-Forwarded-For", "203.0.113.7");
            statuses.Add((await Client.SendAsync(request)).StatusCode);
        }

        Assert.Equal(
            [.. Enumerable.Repeat(HttpStatusCode.Unauthorized, 5), HttpStatusCode.TooManyRequests], statuses);
        Assert.Equal(HttpStatusCode.Unauthorized, (await LoginAsync("nobody@example.com")).StatusCode);
    }

    private static byte[] Png()
    {
        using var surface = SKSurface.Create(new SKImageInfo(600, 400));
        surface.Canvas.Clear(SKColors.Teal);
        using var image = surface.Snapshot();
        using var data = image.Encode(SKEncodedImageFormat.Png, 100);
        return data.ToArray();
    }

    private static Task<HttpResponseMessage> UploadAsync(
        Account account, string kind, byte[] bytes, string contentType = "image/png")
    {
        var file = new ByteArrayContent(bytes);
        file.Headers.ContentType = new MediaTypeHeaderValue(contentType);
        return account.Client.PutAsync($"/users/me/{kind}",
            new MultipartFormDataContent { { file, "file", "image.png" } });
    }
}
