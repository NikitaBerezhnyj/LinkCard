using LinkCard.Common.Exceptions;
using LinkCard.DTOs.Auth;
using LinkCard.Entities;
using LinkCard.Options;
using LinkCard.Mappers;
using LinkCard.Services.Interfaces;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using System.Text;
using Microsoft.AspNetCore.WebUtilities;

namespace LinkCard.Services;

public class AuthService(
    UserManager<ApplicationUser> userManager,
    SignInManager<ApplicationUser> signInManager,
    ITokenService tokenService,
    AppDbContext dbContext,
    JwtOptions jwtOptions,
    EmailOptions emailOptions,
    IEmailSender emailSender,
    IMediaUrlService mediaUrlService) : IAuthService
{
    public async Task<AuthResponse> RegisterAsync(RegisterRequest request, string? ipAddress)
    {
        var user = ApplicationUser.Create(
            request.Username,
            request.Email);

        var result = await userManager.CreateAsync(user, request.Password);
        if (!result.Succeeded)
            throw new ValidationException(result.Errors.Select(e => e.Code));

        var tokens = await IssueTokensAsync(user, ipAddress);
        return ToAuthResponse(tokens, user);
    }

    public async Task<AuthResponse> LoginAsync(LoginRequest request, string? ipAddress)
    {
        var user = await userManager.FindByEmailAsync(request.Email)
            ?? throw new UnauthorizedException("InvalidCredentials");

        var result = await signInManager.CheckPasswordSignInAsync(user, request.Password, lockoutOnFailure: true);
        if (result.IsLockedOut)
            throw new UnauthorizedException("LockedOut");

        if (!result.Succeeded)
            throw new UnauthorizedException("InvalidCredentials");

        // The dashboard shows and saves the links from this response.
        await dbContext.Entry(user).Collection(u => u.Links).Query().OrderBy(l => l.Order).LoadAsync();

        var tokens = await IssueTokensAsync(user, ipAddress);
        return ToAuthResponse(tokens, user);
    }

    public async Task<TokenResponse> RefreshAsync(string refreshToken, string? ipAddress)
    {
        var tokenHash = tokenService.HashToken(refreshToken);
        var existing = await dbContext.RefreshTokens
            .Include(rt => rt.User)
            .FirstOrDefaultAsync(rt => rt.TokenHash == tokenHash);

        if (existing is null || !existing.IsActive)
            throw new UnauthorizedException("Invalid or expired refresh token.");

        existing.RevokedAt = DateTime.UtcNow;

        var tokens = await IssueTokensAsync(existing.User, ipAddress);
        existing.ReplacedByTokenHash = tokenService.HashToken(tokens.RefreshToken);

        await dbContext.SaveChangesAsync();
        return tokens;
    }

    public async Task ForgotPasswordAsync(ForgotPasswordRequest request)
    {
        var user = await userManager.FindByEmailAsync(request.Email);
        if (user is null)
            return;

        var token = await userManager.GeneratePasswordResetTokenAsync(user);
        var urlSafeToken = WebEncoders.Base64UrlEncode(Encoding.UTF8.GetBytes(token));

        var resetLink = $"{emailOptions.PasswordResetUrl}/{urlSafeToken}" +
                         $"?email={Uri.EscapeDataString(user.Email!)}";

        var html = EmailTemplateRenderer.RenderPasswordReset(request.Locale, resetLink);
        var subject = EmailTemplateRenderer.PasswordResetSubjects[request.Locale];
        await emailSender.SendAsync(user.Email!, subject, html);
    }

    public async Task ResetPasswordAsync(string resetToken, ResetPasswordRequest request)
    {
        var user = await userManager.FindByEmailAsync(request.Email)
            ?? throw new ValidationException(["InvalidToken"]);

        string decodedToken;
        try
        {
            decodedToken = Encoding.UTF8.GetString(WebEncoders.Base64UrlDecode(resetToken));
        }
        catch (FormatException)
        {
            throw new ValidationException(["InvalidToken"]);
        }

        var result = await userManager.ResetPasswordAsync(user, decodedToken, request.NewPassword);
        if (!result.Succeeded)
            throw new ValidationException(result.Errors.Select(e => e.Code));

        await dbContext.RefreshTokens
            .Where(rt => rt.UserId == user.Id && rt.RevokedAt == null)
            .ExecuteUpdateAsync(s => s.SetProperty(rt => rt.RevokedAt, DateTime.UtcNow));
    }

    public async Task LogoutAsync(string refreshToken)
    {
        var tokenHash = tokenService.HashToken(refreshToken);
        var existing = await dbContext.RefreshTokens
            .FirstOrDefaultAsync(rt => rt.TokenHash == tokenHash);

        if (existing is not null && existing.IsActive)
        {
            existing.RevokedAt = DateTime.UtcNow;
            await dbContext.SaveChangesAsync();
        }
    }

    private async Task<TokenResponse> IssueTokensAsync(ApplicationUser user, string? ipAddress)
    {
        var accessToken = tokenService.GenerateAccessToken(user);
        var (rawRefreshToken, refreshTokenEntity) = tokenService.GenerateRefreshToken(user.Id, ipAddress);

        dbContext.RefreshTokens.Add(refreshTokenEntity);
        await dbContext.SaveChangesAsync();

        return new TokenResponse
        {
            AccessToken = accessToken,
            AccessTokenExpiresAt = DateTime.UtcNow.AddMinutes(jwtOptions.AccessTokenMinutes),
            RefreshToken = rawRefreshToken,
            RefreshTokenExpiresAt = refreshTokenEntity.ExpiresAt
        };
    }

    private AuthResponse ToAuthResponse(
    TokenResponse tokens,
    ApplicationUser user)
    {
        return new AuthResponse
        {
            AccessToken = tokens.AccessToken,
            AccessTokenExpiresAt = tokens.AccessTokenExpiresAt,
            RefreshToken = tokens.RefreshToken,
            RefreshTokenExpiresAt = tokens.RefreshTokenExpiresAt,
            User = user.ToResponse(mediaUrlService)
        };
    }
}