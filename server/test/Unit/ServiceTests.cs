using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using LinkCard.Entities;
using LinkCard.Options;
using LinkCard.Services;
using Microsoft.IdentityModel.Tokens;

namespace LinkCard.UnitTests;

public class ServiceTests
{
    private static readonly JwtOptions Jwt = new() { Secret = "unit-test-secret-that-is-long-enough" };

    [Fact]
    public void Access_token_is_signed_names_the_user_and_expires()
    {
        var user = new ApplicationUser { Id = Guid.NewGuid(), UserName = "alice", Email = "alice@example.com" };

        var token = new TokenService(Jwt).GenerateAccessToken(user);

        var principal = new JwtSecurityTokenHandler().ValidateToken(token, new TokenValidationParameters
        {
            ValidIssuer = "LinkCard",
            ValidAudience = "LinkCard",
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(Jwt.Secret))
        }, out var validated);
        Assert.Equal(user.Id.ToString(), principal.FindFirstValue(ClaimTypes.NameIdentifier));
        Assert.Equal("alice", principal.FindFirstValue(ClaimTypes.Name));
        Assert.InRange(validated.ValidTo, DateTime.UtcNow.AddMinutes(14), DateTime.UtcNow.AddMinutes(15));
    }

    [Fact]
    public void Refresh_token_is_random_and_only_its_hash_is_stored()
    {
        var service = new TokenService(Jwt);
        var userId = Guid.NewGuid();

        var (first, entity) = service.GenerateRefreshToken(userId, "203.0.113.1");
        var (second, _) = service.GenerateRefreshToken(userId, null);

        Assert.NotEqual(first, second);
        Assert.NotEqual(first, entity.TokenHash);
        Assert.Equal(service.HashToken(first), entity.TokenHash);
        Assert.True(entity.IsActive);
        Assert.InRange(entity.ExpiresAt, DateTime.UtcNow.AddDays(29), DateTime.UtcNow.AddDays(30));
    }

    [Theory]
    [InlineData("https://cdn.example.com")]
    [InlineData("https://cdn.example.com/")]
    public void Media_url_joins_base_bucket_and_key(string baseUrl)
    {
        var options = new S3Options
        {
            AccessKey = "a", SecretKey = "s", BucketName = "linkcard", Endpoint = "", PublicBaseUrl = baseUrl
        };

        Assert.Equal("https://cdn.example.com/linkcard/avatars/1.webp",
            new MediaUrlService(options).GetUrl("avatars/1.webp"));
    }
}
