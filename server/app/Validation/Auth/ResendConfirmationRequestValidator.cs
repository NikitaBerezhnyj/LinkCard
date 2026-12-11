using FluentValidation;
using LinkCard.DTOs.Auth;
using LinkCard.Services;

namespace LinkCard.Validation.Auth;

public class ResendConfirmationRequestValidator : AbstractValidator<ResendConfirmationRequest>
{
    public ResendConfirmationRequestValidator()
    {
        RuleFor(x => x.Email).NotEmpty().EmailAddress();
        RuleFor(x => x.Locale).Must(EmailTemplateRenderer.ConfirmEmailSubjects.ContainsKey);
    }
}