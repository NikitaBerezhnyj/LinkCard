using LinkCard.Common.Exceptions;
using LinkCard.Services.Interfaces;
using SkiaSharp;

namespace LinkCard.Services;

public class SkiaImageProcessor : IImageProcessor
{
    private const int MaxSourceDimension = 8000;
    private const int MaxBackgroundWidth = 3840;
    private const int AvatarSize = 512;

    private static readonly Dictionary<ImageKind, (int Width, int Height)> MinDimensions = new()
    {
        [ImageKind.Avatar] = (100, 100),
        [ImageKind.Background] = (400, 200)
    };

    public async Task<(Stream Stream, string ContentType, string Extension)> ProcessAsync(
        Stream input, string contentType, ImageKind kind, CancellationToken ct = default)
    {
        var buffer = new MemoryStream();
        await input.CopyToAsync(buffer, ct);
        buffer.Position = 0;

        using var data = SKData.CreateCopy(buffer.ToArray());
        using var codec = SKCodec.Create(data);

        if (codec?.EncodedFormat is not (SKEncodedImageFormat.Jpeg or SKEncodedImageFormat.Png
            or SKEncodedImageFormat.Webp or SKEncodedImageFormat.Gif))
            throw new BadRequestException("File is not a valid or supported image.");

        var origin = codec.EncodedOrigin;
        var isSideways = origin >= SKEncodedOrigin.LeftTop;
        var width = isSideways ? codec.Info.Height : codec.Info.Width;
        var height = isSideways ? codec.Info.Width : codec.Info.Height;

        if (width > MaxSourceDimension || height > MaxSourceDimension)
            throw new BadRequestException(
                $"Image dimensions too large: {width}x{height}px (maximum {MaxSourceDimension}x{MaxSourceDimension}px).");

        var min = MinDimensions[kind];
        if (width < min.Width || height < min.Height)
            throw new BadRequestException(
                $"Image is too small: {width}x{height}px (minimum {min.Width}x{min.Height}px).");

        if (codec.EncodedFormat == SKEncodedImageFormat.Gif)
            return (buffer, "image/gif", "gif");

        using var bitmap = SKBitmap.Decode(codec)
            ?? throw new BadRequestException("File is not a valid or supported image.");

        var ratio = Math.Min(1f, (float)MaxBackgroundWidth / width);
        var target = kind == ImageKind.Avatar
            ? new SKSizeI(AvatarSize, AvatarSize)
            : new SKSizeI((int)(width * ratio), (int)(height * ratio));

        using var surface = SKSurface.Create(new SKImageInfo(target.Width, target.Height));
        var scale = Math.Max((float)target.Width / width, (float)target.Height / height);
        surface.Canvas.Translate((target.Width - width * scale) / 2, (target.Height - height * scale) / 2);
        surface.Canvas.Scale(scale);
        surface.Canvas.Concat(OrientationMatrix(origin, width, height));

        using var source = SKImage.FromBitmap(bitmap);
        surface.Canvas.DrawImage(source, 0, 0, new SKSamplingOptions(SKFilterMode.Linear, SKMipmapMode.Linear));

        var (format, quality, mimeType, extension) = (kind, codec.EncodedFormat) switch
        {
            (ImageKind.Avatar, _) => (SKEncodedImageFormat.Webp, 80, "image/webp", "webp"),
            (_, SKEncodedImageFormat.Png) => (SKEncodedImageFormat.Png, 100, "image/png", "png"),
            (_, SKEncodedImageFormat.Webp) => (SKEncodedImageFormat.Webp, 85, "image/webp", "webp"),
            _ => (SKEncodedImageFormat.Jpeg, 85, "image/jpeg", "jpg")
        };

        using var result = surface.Snapshot();
        using var encoded = result.Encode(format, quality);

        return (new MemoryStream(encoded.ToArray()), mimeType, extension);
    }

    // Re-encoding drops EXIF, so the camera orientation has to be baked into the pixels.
    private static SKMatrix OrientationMatrix(SKEncodedOrigin origin, int width, int height) => origin switch
    {
        SKEncodedOrigin.TopRight => new SKMatrix(-1, 0, width, 0, 1, 0, 0, 0, 1),
        SKEncodedOrigin.BottomRight => new SKMatrix(-1, 0, width, 0, -1, height, 0, 0, 1),
        SKEncodedOrigin.BottomLeft => new SKMatrix(1, 0, 0, 0, -1, height, 0, 0, 1),
        SKEncodedOrigin.LeftTop => new SKMatrix(0, 1, 0, 1, 0, 0, 0, 0, 1),
        SKEncodedOrigin.RightTop => new SKMatrix(0, -1, width, 1, 0, 0, 0, 0, 1),
        SKEncodedOrigin.RightBottom => new SKMatrix(0, -1, width, -1, 0, height, 0, 0, 1),
        SKEncodedOrigin.LeftBottom => new SKMatrix(0, 1, 0, -1, 0, height, 0, 0, 1),
        _ => SKMatrix.Identity
    };
}
