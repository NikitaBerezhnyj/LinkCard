using FluentValidation;
using LinkCard.DTOs.Users.Requests;
using LinkCard.Validation.Common;

namespace LinkCard.Validation.Users;

public class UpdateStylesRequestValidator : AbstractValidator<UpdateStylesRequest>
{
    private static readonly string[] Fonts = ["fira", "piazzolla", "shantell", "unbounded"];

    private static readonly string[] Layouts = ["draft", "office", "comic", "party", "midnight", "neon"];

    public UpdateStylesRequestValidator()
    {
        When(x => x.Layout is not null, () =>
            RuleFor(x => x.Layout!)
                .Must(layout => Layouts.Contains(layout))
                .WithMessage($"Layout must be one of: {string.Join(", ", Layouts)}."));

        When(x => x.Font is not null, () =>
            RuleFor(x => x.Font!)
                .Must(font => Fonts.Contains(font))
                .WithMessage($"Font must be one of: {string.Join(", ", Fonts)}."));

        When(x => x.CardColor is not null, () =>
            RuleFor(x => x.CardColor!).IsOpaqueHexColor());

        When(x => x.AccentColor is not null, () =>
            RuleFor(x => x.AccentColor!).IsHexColor());

        RuleFor(x => x.Background!)
            .SetValidator(new UpdateBackgroundRequestValidator())
            .When(x => x.Background is not null);
    }
}