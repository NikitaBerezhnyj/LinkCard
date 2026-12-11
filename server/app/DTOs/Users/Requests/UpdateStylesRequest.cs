namespace LinkCard.DTOs.Users.Requests;

public class UpdateStylesRequest
{
    public string? Layout { get; set; }
    public string? Font { get; set; }
    public string? AccentColor { get; set; }
    public string? CardColor { get; set; }
    public UpdateBackgroundRequest? Background { get; set; }
}