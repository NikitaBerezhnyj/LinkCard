using System.Net.Http.Json;
using System.Text.Json;
using DotNet.Testcontainers.Builders;
using DotNet.Testcontainers.Containers;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Testcontainers.PostgreSql;

namespace LinkCard.IntegrationTests;

/// <summary>The real API against throwaway containers; only settings differ from production.</summary>
public class ApiFactory : WebApplicationFactory<Program>, IAsyncLifetime
{
    public const string Origin = "http://linkcard.test";

    // Same images as docker-compose.prod.yaml.
    private readonly PostgreSqlContainer postgres = new PostgreSqlBuilder("postgres:17").Build();

    private readonly IContainer storage = new ContainerBuilder("chrislusf/seaweedfs:4.57")
        .WithCommand("server", "-s3", "-dir=/data", "-volume.max=0", "-master.volumeSizeLimitMB=1024")
        .WithEnvironment("AWS_ACCESS_KEY_ID", "test-access")
        .WithEnvironment("AWS_SECRET_ACCESS_KEY", "test-secret")
        .WithPortBinding(8333, true)
        .WithWaitStrategy(Wait.ForUnixContainer()
            .UntilHttpRequestIsSucceeded(r => r.ForPort(8333).ForPath("/healthz")))
        .Build();

    private readonly IContainer mail = new ContainerBuilder("axllent/mailpit:v1.34.1")
        .WithPortBinding(1025, true)
        .WithPortBinding(8025, true)
        .WithWaitStrategy(Wait.ForUnixContainer()
            .UntilHttpRequestIsSucceeded(r => r.ForPort(8025).ForPath("/livez")))
        .Build();

    public HttpClient Mail { get; private set; } = null!;

    private string StorageUrl => $"http://{storage.Hostname}:{storage.GetMappedPublicPort(8333)}";

    public async Task InitializeAsync()
    {
        await Task.WhenAll(postgres.StartAsync(), storage.StartAsync(), mail.StartAsync());
        Mail = new HttpClient { BaseAddress = new Uri($"http://{mail.Hostname}:{mail.GetMappedPublicPort(8025)}") };
    }

    async Task IAsyncLifetime.DisposeAsync()
    {
        await base.DisposeAsync();
        await Task.WhenAll(
            postgres.DisposeAsync().AsTask(), storage.DisposeAsync().AsTask(), mail.DisposeAsync().AsTask());
    }

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        var database = new Npgsql.NpgsqlConnectionStringBuilder(postgres.GetConnectionString());
        var settings = new Dictionary<string, string?>
        {
            ["DB_HOST"] = database.Host,
            ["DB_PORT"] = database.Port.ToString(),
            ["DB_NAME"] = database.Database,
            ["DB_USERNAME"] = database.Username,
            ["DB_PASSWORD"] = database.Password,
            ["JWT_SECRET"] = "integration-test-secret-that-is-long-enough",
            ["ORIGIN_WEBSITE"] = Origin,
            ["SMTP_HOST"] = mail.Hostname,
            ["SMTP_PORT"] = mail.GetMappedPublicPort(1025).ToString(),
            ["SMTP_EMAIL"] = "noreply@linkcard.test",
            ["SMTP_PASSWORD"] = "",
            ["S3_ACCESS_KEY"] = "test-access",
            ["S3_SECRET_KEY"] = "test-secret",
            ["S3_BUCKET"] = "linkcard",
            ["S3_ENDPOINT"] = StorageUrl,
            ["S3_PUBLIC_BASE_URL"] = StorageUrl
        };

        builder.UseEnvironment("Production");
        foreach (var (key, value) in settings)
            builder.UseSetting(key, value);
    }

    public async Task ResetDatabaseAsync()
    {
        using var scope = Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        // Cascades to links and refresh tokens; the data protection keys must survive.
        await db.Database.ExecuteSqlRawAsync("""TRUNCATE "AspNetUsers" CASCADE""");
    }
}

[CollectionDefinition(Name)]
public class ApiCollection : ICollectionFixture<ApiFactory>
{
    public const string Name = "api";
}
