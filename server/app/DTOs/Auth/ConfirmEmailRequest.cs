namespace LinkCard.DTOs.Auth;

public class ConfirmEmailRequest
{
    public Guid Id { get; set; }
    public string Email { get; set; } = string.Empty;
}