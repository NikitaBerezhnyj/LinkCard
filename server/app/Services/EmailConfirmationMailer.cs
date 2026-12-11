using LinkCard.Entities;
using LinkCard.Options;
using LinkCard.Services.Interfaces;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.WebUtilities;
using System.Text;

namespace LinkCard.Services;

public class EmailConfirmationMailer(
    UserManager<ApplicationUser> userManager,
    EmailOptions options,
    IEmailSender emailSender)
{
    // An address other than the current one is a change that takes effect only once it is confirmed.
    public async Task SendAsync(ApplicationUser user, string address, string locale)
    {
        var token = string.Equals(address, user.Email, StringComparison.OrdinalIgnoreCase)
            ? await userManager.GenerateEmailConfirmationTokenAsync(user)
            : await userManager.GenerateChangeEmailTokenAsync(user, address);

        var link = $"{options.ConfirmEmailUrl}/{WebEncoders.Base64UrlEncode(Encoding.UTF8.GetBytes(token))}" +
                   $"?id={user.Id}&email={Uri.EscapeDataString(address)}";

        await emailSender.SendAsync(
            address,
            EmailTemplateRenderer.ConfirmEmailSubjects[locale],
            EmailTemplateRenderer.Render("ConfirmEmail", locale, link));
    }
}
