using FluentValidation;
using LinkCard.DTOs.Auth;
using LinkCard.Services;

namespace LinkCard.Validation.Auth;

public class ForgotPasswordRequestValidator : AbstractValidator<ForgotPasswordRequest>
{
    public ForgotPasswordRequestValidator()
    {
        RuleFor(x => x.Email).NotEmpty().EmailAddress();
        RuleFor(x => x.Locale).Must(EmailTemplateRenderer.PasswordResetSubjects.ContainsKey);
    }
}