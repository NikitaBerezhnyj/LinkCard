using LinkCard.DTOs.Auth;

namespace LinkCard.Services.Interfaces;

public interface IAuthService
{
    Task RegisterAsync(RegisterRequest request);
    Task<AuthResponse> LoginAsync(LoginRequest request, string? ipAddress);
    Task<AuthResponse?> ConfirmEmailAsync(string confirmToken, ConfirmEmailRequest request, string? ipAddress);
    Task ResendConfirmationAsync(ResendConfirmationRequest request);
    Task<TokenResponse> RefreshAsync(string refreshToken, string? ipAddress);
    Task ForgotPasswordAsync(ForgotPasswordRequest request);
    Task ResetPasswordAsync(string resetToken, ResetPasswordRequest request);
    Task LogoutAsync(string refreshToken);
}