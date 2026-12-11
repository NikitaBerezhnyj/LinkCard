using LinkCard.Entities;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;

namespace LinkCard.Services;

public class ConfirmationTokenProviderOptions : DataProtectionTokenProviderOptions
{
    public const string ProviderName = "EmailConfirmation";

    public ConfirmationTokenProviderOptions()
    {
        Name = ProviderName;
        // A confirmation email can wait in the inbox much longer than a password reset link.
        TokenLifespan = TimeSpan.FromDays(1);
    }
}

public class ConfirmationTokenProvider(
    IDataProtectionProvider dataProtectionProvider,
    IOptions<ConfirmationTokenProviderOptions> options,
    ILogger<DataProtectorTokenProvider<ApplicationUser>> logger)
    : DataProtectorTokenProvider<ApplicationUser>(dataProtectionProvider, options, logger);
