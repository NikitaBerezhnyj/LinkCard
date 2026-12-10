using LinkCard.Common.Exceptions;
using LinkCard.DTOs.Media;
using LinkCard.Entities;
using LinkCard.Entities.Enums;
using LinkCard.Services.Interfaces;
using Microsoft.AspNetCore.Identity;

namespace LinkCard.Services;

public class UploadService(
    IFileStorage fileStorage,
    IImageProcessor imageProcessor,
    IMediaUrlService mediaUrlService,
    UserManager<ApplicationUser> userManager) : IUploadService
{
    private static readonly HashSet<string> AllowedContentTypes = new(
        StringComparer.OrdinalIgnoreCase)
    {
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif"
    };

    private const long MaxFileSizeBytes = 10 * 1024 * 1024;

    public async Task<AvatarUploadResponse> UploadAvatarAsync(Guid userId, IFormFile file, CancellationToken ct = default)
    {
        var processed = await ProcessAndUploadAsync(userId, file, ImageKind.Avatar, "avatars", ct);

        string? previousKey = null;

        await SaveUserAsync(userId, user =>
        {
            previousKey = user.AvatarKey;
            user.AvatarKey = processed.Key;
        }, ct);

        await DeletePreviousAsync(previousKey, processed.Key, ct);

        return new AvatarUploadResponse { AvatarUrl = mediaUrlService.GetUrl(processed.Key) };
    }

    public async Task<BackgroundUploadResponse> UploadBackgroundAsync(Guid userId, IFormFile file, CancellationToken ct = default)
    {
        var processed = await ProcessAndUploadAsync(userId, file, ImageKind.Background, "backgrounds", ct);

        string? previousKey = null;

        await SaveUserAsync(userId, user =>
        {
            previousKey = user.Styles.Background.ImageKey;
            user.Styles.Background.Type = BackgroundType.Image;
            user.Styles.Background.ImageKey = processed.Key;
        }, ct);

        await DeletePreviousAsync(previousKey, processed.Key, ct);

        return new BackgroundUploadResponse { BackgroundUrl = mediaUrlService.GetUrl(processed.Key) };
    }

    private async Task<UploadedImage> ProcessAndUploadAsync(
        Guid userId,
        IFormFile file,
        ImageKind kind,
        string folder,
        CancellationToken ct)
    {
        ValidateFile(file);

        await using var input = file.OpenReadStream();

        var (processedStream, contentType, extension) =
            await imageProcessor.ProcessAsync(
                input,
                file.ContentType,
                kind,
                ct);

        await using (processedStream)
        {
            // A new URL for every upload, so browsers do not keep showing the cached image.
            var key = $"{folder}/{userId}-{Guid.NewGuid():N}.{extension}";

            await fileStorage.UploadAsync(
                processedStream,
                key,
                contentType,
                ct);

            return new UploadedImage(key);
        }
    }

    private async Task DeletePreviousAsync(
        string? previousKey,
        string newKey,
        CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(previousKey) ||
            previousKey == newKey)
        {
            return;
        }

        await fileStorage.DeleteAsync(previousKey, ct);
    }

    private static void ValidateFile(IFormFile? file)
    {
        if (file is null || file.Length == 0)
            throw new BadRequestException("File is required.");

        if (file.Length > MaxFileSizeBytes)
            throw new BadRequestException("File exceeds the 10 MB size limit.");

        if (!AllowedContentTypes.Contains(file.ContentType))
            throw new BadRequestException("Unsupported file type.");
    }

    private async Task<ApplicationUser> GetUserAsync(Guid userId)
    {
        return await userManager.FindByIdAsync(userId.ToString())
            ?? throw new NotFoundException("User not found.");
    }

    private async Task SaveUserAsync(
    Guid userId,
    Action<ApplicationUser> applyChange,
    CancellationToken ct)
    {
        const int maxAttempts = 3;

        for (var attempt = 1; attempt <= maxAttempts; attempt++)
        {
            var user = await GetUserAsync(userId);
            applyChange(user);

            var result = await userManager.UpdateAsync(user);

            if (result.Succeeded)
                return;

            var isConcurrencyFailure = result.Errors
                .Any(e => e.Code == "ConcurrencyFailure");

            if (!isConcurrencyFailure || attempt == maxAttempts)
            {
                throw new ValidationException(
                    result.Errors.Select(e => e.Description));
            }
        }
    }

    private sealed record UploadedImage(string Key);
}