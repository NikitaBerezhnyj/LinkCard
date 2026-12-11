using FluentValidation;
using LinkCard.DTOs.Auth;
using LinkCard.Services;
using LinkCard.Validation.Common;

namespace LinkCard.Validation.Auth;

public class RegisterRequestValidator : AbstractValidator<RegisterRequest>
{
    public RegisterRequestValidator()
    {
        RuleFor(x => x.Username)
            .NotEmpty()
            .IsUsername();

        RuleFor(x => x.Email)
            .NotEmpty()
            .EmailAddress();

        RuleFor(x => x.Password)
            .NotEmpty()
            .MinimumLength(8);

        RuleFor(x => x.Locale).Must(EmailTemplateRenderer.ConfirmEmailSubjects.ContainsKey);
    }
}