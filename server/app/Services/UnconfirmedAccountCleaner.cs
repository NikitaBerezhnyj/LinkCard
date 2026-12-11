using Microsoft.EntityFrameworkCore;

namespace LinkCard.Services;

// Matches the lifetime of the confirmation link: after it, only a new sign-up can use the name and address.
public class UnconfirmedAccountCleaner(IServiceScopeFactory scopes, ILogger<UnconfirmedAccountCleaner> logger)
    : BackgroundService
{
    public static readonly TimeSpan MaxAge = TimeSpan.FromDays(1);

    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        using var timer = new PeriodicTimer(TimeSpan.FromHours(1));
        do
        {
            try
            {
                using var scope = scopes.CreateScope();
                var deleted = await DeleteExpiredAsync(scope.ServiceProvider.GetRequiredService<AppDbContext>(), ct);
                if (deleted > 0)
                    logger.LogInformation("Deleted {Count} accounts that never confirmed their email", deleted);
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                logger.LogError(ex, "Cleaning up unconfirmed accounts failed");
            }
        }
        while (await timer.WaitForNextTickAsync(ct));
    }

    // Unconfirmed accounts cannot sign in, so they have no images to remove from storage.
    public static Task<int> DeleteExpiredAsync(AppDbContext db, CancellationToken ct = default) =>
        db.Users
            .Where(u => !u.EmailConfirmed && u.CreatedAt < DateTime.UtcNow - MaxAge)
            .ExecuteDeleteAsync(ct);
}
