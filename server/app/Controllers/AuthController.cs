using LinkCard.DTOs.Auth;
using LinkCard.Services.Interfaces;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace LinkCard.Controllers;

[ApiController]
[Route("auth")]
public class AuthController(
    IAuthService authService,
    IWebHostEnvironment env) : ControllerBase
{
    [HttpPost("register")]
    [EnableRateLimiting("sensitive")]
    public async Task<IActionResult> Register(
        RegisterRequest request)
    {
        await authService.RegisterAsync(request);

        return Accepted();
    }

    [HttpPost("email/confirm/{confirmToken}")]
    [EnableRateLimiting("sensitive")]
    public async Task<IActionResult> ConfirmEmail(
        string confirmToken,
        ConfirmEmailRequest request)
    {
        var result = await authService.ConfirmEmailAsync(
            confirmToken,
            request,
            GetIpAddress());

        if (result is null)
            return Ok();

        SetRefreshTokenCookie(
            result.RefreshToken,
            result.RefreshTokenExpiresAt);

        return Ok(result);
    }

    [HttpPost("email/resend")]
    [EnableRateLimiting("sensitive")]
    public async Task<IActionResult> ResendConfirmation(
        ResendConfirmationRequest request)
    {
        await authService.ResendConfirmationAsync(request);

        return Ok();
    }

    [HttpPost("login")]
    [EnableRateLimiting("sensitive")]
    public async Task<ActionResult<AuthResponse>> Login(
        LoginRequest request)
    {
        var result = await authService.LoginAsync(
            request,
            GetIpAddress());

        SetRefreshTokenCookie(
            result.RefreshToken,
            result.RefreshTokenExpiresAt);

        return Ok(result);
    }

    [HttpPost("refresh")]
    public async Task<ActionResult<TokenResponse>> Refresh(
        [FromBody] RefreshRequest? request)
    {
        var token = request?.RefreshToken
            ?? Request.Cookies["refreshToken"];

        if (string.IsNullOrEmpty(token))
            return Unauthorized(new
            {
                message = "Refresh token is missing."
            });

        var result = await authService.RefreshAsync(
            token,
            GetIpAddress());

        SetRefreshTokenCookie(
            result.RefreshToken,
            result.RefreshTokenExpiresAt);

        return Ok(result);
    }

    [HttpPost("password/forgot")]
    [EnableRateLimiting("sensitive")]
    public async Task<IActionResult> ForgotPassword(
        ForgotPasswordRequest request)
    {
        await authService.ForgotPasswordAsync(request);

        return Ok();
    }

    [HttpPost("password/reset/{resetToken}")]
    [EnableRateLimiting("sensitive")]
    public async Task<IActionResult> ResetPassword(
        string resetToken,
        ResetPasswordRequest request)
    {
        await authService.ResetPasswordAsync(
            resetToken,
            request);

        return Ok();
    }

    [HttpPost("logout")]
    public async Task<IActionResult> Logout(
        [FromBody] RefreshRequest? request)
    {
        var token = request?.RefreshToken
            ?? Request.Cookies["refreshToken"];

        if (!string.IsNullOrEmpty(token))
            await authService.LogoutAsync(token);

        Response.Cookies.Delete("refreshToken");

        return NoContent();
    }

    private void SetRefreshTokenCookie(
        string token,
        DateTime expiresAt)
    {
        Response.Cookies.Append("refreshToken", token, new CookieOptions
        {
            HttpOnly = true,
            Secure = !env.IsDevelopment(),
            SameSite = SameSiteMode.Strict,
            Expires = expiresAt,
            Path = "/"
        });
    }

    private string? GetIpAddress() =>
        HttpContext.Connection.RemoteIpAddress?.ToString();
}