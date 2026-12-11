using System.Text;
using Amazon.S3;
using FluentValidation;
using LinkCard.Configuration;
using LinkCard.Entities;
using LinkCard.Filters;
using LinkCard.Middleware;
using LinkCard.Options;
using LinkCard.Services;
using LinkCard.Services.Interfaces;
using Mapster;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.Threading.RateLimiting;
using System.Security.Claims;
using Microsoft.AspNetCore.HttpOverrides;

var builder = WebApplication.CreateBuilder(args);

var configuration = builder.Configuration;

var connectionString = configuration["DB_HOST"] is not null
    ? $"Host={configuration["DB_HOST"]};" +
      $"Port={configuration["DB_PORT"]};" +
      $"Database={configuration["DB_NAME"]};" +
      $"Username={configuration["DB_USERNAME"]};" +
      $"Password={configuration["DB_PASSWORD"]}"
    : configuration.GetConnectionString("Default");

var jwtOptions = new JwtOptions
{
    Secret = configuration["JWT_SECRET"]
        ?? throw new InvalidOperationException(
            "JWT_SECRET is not configured."),

    AccessTokenMinutes = 15,
    RefreshTokenDays = 30
};

var emailOptions = new EmailOptions
{
    Host = configuration["SMTP_HOST"]
        ?? throw new InvalidOperationException(
            "SMTP_HOST is not configured."),

    Port = int.Parse(
        configuration["SMTP_PORT"]
            ?? throw new InvalidOperationException(
                "SMTP_PORT is not configured.")),

    Email = configuration["SMTP_EMAIL"]
        ?? throw new InvalidOperationException(
            "SMTP_EMAIL is not configured."),

    Password = configuration["SMTP_PASSWORD"],

    PasswordResetUrl =
        $"{configuration["ORIGIN_WEBSITE"]}/reset-password",

    ConfirmEmailUrl =
        $"{configuration["ORIGIN_WEBSITE"]}/confirm-email"
};

var s3Options = new S3Options
{
    AccessKey = configuration["S3_ACCESS_KEY"]
        ?? throw new InvalidOperationException(
            "S3_ACCESS_KEY is not configured."),

    SecretKey = configuration["S3_SECRET_KEY"]
        ?? throw new InvalidOperationException(
            "S3_SECRET_KEY is not configured."),

    BucketName = configuration["S3_BUCKET"]
        ?? throw new InvalidOperationException(
            "S3_BUCKET is not configured."),

    Endpoint = configuration["S3_ENDPOINT"] ?? "",

    PublicBaseUrl = configuration["S3_PUBLIC_BASE_URL"]
        ?? throw new InvalidOperationException(
            "S3_PUBLIC_BASE_URL is not configured."),

    Region = configuration["S3_REGION"] ?? "us-east-1"
};

MappingConfiguration.Register(TypeAdapterConfig.GlobalSettings);

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(connectionString));

builder.Services.AddDataProtection()
    .PersistKeysToDbContext<AppDbContext>()
    .SetApplicationName("LinkCard");

builder.Services
    .AddIdentityCore<ApplicationUser>(options =>
    {
        options.Password.RequiredLength = 8;
        options.Password.RequireNonAlphanumeric = true;
        options.Password.RequireUppercase = true;
        options.Password.RequireLowercase = true;
        options.Password.RequireDigit = true;

        options.User.RequireUniqueEmail = true;

        options.Tokens.EmailConfirmationTokenProvider = ConfirmationTokenProviderOptions.ProviderName;
        options.Tokens.ChangeEmailTokenProvider = ConfirmationTokenProviderOptions.ProviderName;

        options.Lockout.MaxFailedAccessAttempts = 5;
        options.Lockout.DefaultLockoutTimeSpan =
            TimeSpan.FromMinutes(15);
    })
    .AddRoles<IdentityRole<Guid>>()
    .AddEntityFrameworkStores<AppDbContext>()
    .AddSignInManager()
    .AddDefaultTokenProviders()
    .AddTokenProvider<ConfirmationTokenProvider>(ConfirmationTokenProviderOptions.ProviderName);

builder.Services.Configure<DataProtectionTokenProviderOptions>(options =>
{
    options.TokenLifespan = TimeSpan.FromHours(1);
});

builder.Services
    .AddAuthentication(options =>
    {
        options.DefaultAuthenticateScheme =
            JwtBearerDefaults.AuthenticationScheme;

        options.DefaultChallengeScheme =
            JwtBearerDefaults.AuthenticationScheme;
    })
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,

            ValidIssuer = jwtOptions.Issuer,
            ValidAudience = jwtOptions.Audience,

            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(jwtOptions.Secret)),

            ClockSkew = TimeSpan.Zero
        };
    });

builder.Services.AddAuthorization();

builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
    options.ForwardedHeaders =
        ForwardedHeaders.XForwardedFor |
        ForwardedHeaders.XForwardedProto;

    // Caddy and Next reach the API from changing Docker addresses; production does not publish its port.
    options.KnownIPNetworks.Clear();
    options.KnownProxies.Clear();
});

// Requests per minute. The end-to-end stand raises them: all its tests share one address.
var globalLimit = configuration.GetValue("RATE_LIMIT_GLOBAL", 120);
var sensitiveLimit = configuration.GetValue("RATE_LIMIT_SENSITIVE", 5);
var uploadLimit = configuration.GetValue("RATE_LIMIT_UPLOAD", 10);

builder.Services.AddRateLimiter(options =>
{
    options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(context =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = globalLimit,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0
            }));

    options.AddPolicy("sensitive", context =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = sensitiveLimit,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0
            }));

    options.AddPolicy("upload", context =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: context.User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                ?? context.Connection.RemoteIpAddress?.ToString()
                ?? "unknown",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = uploadLimit,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0
            }));

    options.OnRejected = async (context, ct) =>
    {
        context.HttpContext.Response.StatusCode = StatusCodes.Status429TooManyRequests;
        await context.HttpContext.Response.WriteAsJsonAsync(
            new { message = "Too many requests. Please try again later." }, ct);
    };
});

builder.Services.AddSingleton(jwtOptions);
builder.Services.AddSingleton(emailOptions);
builder.Services.AddSingleton(s3Options);

builder.Services.AddSingleton<IAmazonS3>(_ =>
{
    var config = new AmazonS3Config
    {
        RegionEndpoint =
            Amazon.RegionEndpoint.GetBySystemName(s3Options.Region)
    };

    if (!string.IsNullOrEmpty(s3Options.Endpoint))
    {
        config.ServiceURL = s3Options.Endpoint;
        config.ForcePathStyle = true;
    }

    return new AmazonS3Client(
        s3Options.AccessKey,
        s3Options.SecretKey,
        config);
});

builder.Services.AddScoped<ITokenService, TokenService>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IUserService, UserService>();

builder.Services.AddScoped<IEmailSender, SmtpEmailSender>();
builder.Services.AddScoped<EmailConfirmationMailer>();

builder.Services.AddScoped<IFileStorage, S3FileStorage>();
builder.Services.AddScoped<IMediaUrlService, MediaUrlService>();
builder.Services.AddScoped<IImageProcessor, SkiaImageProcessor>();
builder.Services.AddScoped<IUploadService, UploadService>();

builder.Services.AddHostedService<S3BucketInitializer>();
builder.Services.AddHostedService<UnconfirmedAccountCleaner>();

builder.Services.AddValidatorsFromAssemblyContaining<Program>();

builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", policy =>
    {
        var origin = configuration["ORIGIN_WEBSITE"];

        if (!string.IsNullOrEmpty(origin))
        {
            policy
                .WithOrigins(origin)
                .AllowAnyHeader()
                .AllowAnyMethod()
                .AllowCredentials();
        }
    });
});

builder.Services
    .AddControllers(options =>
    {
        options.Filters.Add<ValidationFilter>();
    })
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(
            new System.Text.Json.Serialization.JsonStringEnumConverter());
        options.JsonSerializerOptions.UnmappedMemberHandling =
            System.Text.Json.Serialization.JsonUnmappedMemberHandling.Disallow;
    });

builder.Services.AddOpenApi();
builder.Services
    .AddHealthChecks()
    .AddNpgSql(connectionString!);

var app = builder.Build();

await using (var scope = app.Services.CreateAsyncScope())
{
    await scope.ServiceProvider.GetRequiredService<AppDbContext>().Database.MigrateAsync();
}

app.UseForwardedHeaders();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();

    app.UseSwaggerUI(
        options => options.SwaggerEndpoint(
            "/openapi/v1.json",
            "LinkCard API v1"));
}

if (!app.Environment.IsDevelopment())
    app.UseHsts();

app.UseMiddleware<ExceptionHandlingMiddleware>();

app.UseHttpsRedirection();
app.UseCors("Frontend");
app.UseAuthentication();
app.UseAuthorization();
app.UseRateLimiter();

app.MapControllers();
app.MapHealthChecks("/healthcheck");

app.Run();