using LinkCard.Common.Exceptions;
using LinkCard.Services;
using LinkCard.Services.Interfaces;
using SkiaSharp;

namespace LinkCard.UnitTests;

public class ImageProcessorTests
{
    private static byte[] Encode(int width, int height, SKEncodedImageFormat format, Action<SKCanvas>? draw = null)
    {
        using var surface = SKSurface.Create(new SKImageInfo(width, height));
        surface.Canvas.Clear(SKColors.Blue);
        draw?.Invoke(surface.Canvas);
        using var image = surface.Snapshot();
        using var data = image.Encode(format, 100);
        return data.ToArray();
    }

    private static async Task<(byte[] Bytes, string ContentType, string Extension)> Process(byte[] input, ImageKind kind)
    {
        var (stream, contentType, extension) =
            await new SkiaImageProcessor().ProcessAsync(new MemoryStream(input), "image/png", kind);
        var output = new MemoryStream();
        stream.Position = 0;
        await stream.CopyToAsync(output);
        return (output.ToArray(), contentType, extension);
    }

    [Fact]
    public async Task Avatar_becomes_a_square_webp()
    {
        var (bytes, contentType, extension) = await Process(Encode(800, 600, SKEncodedImageFormat.Png), ImageKind.Avatar);

        using var result = SKBitmap.Decode(bytes);
        Assert.Equal((512, 512), (result.Width, result.Height));
        Assert.Equal(("image/webp", "webp"), (contentType, extension));
    }

    [Fact]
    public async Task Wide_background_is_scaled_down_and_keeps_its_format()
    {
        var (bytes, contentType, _) = await Process(Encode(5000, 1000, SKEncodedImageFormat.Png), ImageKind.Background);

        using var result = SKBitmap.Decode(bytes);
        Assert.Equal((3840, 768), (result.Width, result.Height));
        Assert.Equal("image/png", contentType);
    }

    [Theory]
    [InlineData(ImageKind.Avatar, 99, 100, "ImageTooSmall")]
    [InlineData(ImageKind.Background, 399, 200, "ImageTooSmall")]
    [InlineData(ImageKind.Background, 8001, 200, "ImageTooLarge")]
    public async Task Size_limits_are_enforced(ImageKind kind, int width, int height, string code)
    {
        var error = await Assert.ThrowsAsync<BadRequestException>(
            () => Process(Encode(width, height, SKEncodedImageFormat.Png), kind));

        Assert.Equal(code, error.Message);
    }

    [Fact]
    public async Task Data_that_is_not_an_image_is_rejected()
    {
        var error = await Assert.ThrowsAsync<BadRequestException>(
            () => Process("<svg></svg>"u8.ToArray(), ImageKind.Avatar));

        Assert.Equal("UnsupportedImage", error.Message);
    }

    [Fact]
    public async Task Gif_is_stored_unchanged_to_keep_the_animation()
    {
        // Skia cannot write GIF: a 120x120 header with a two-colour palette and one frame.
        byte[] gif =
        [
            .. "GIF89a"u8, 120, 0, 120, 0, 0x80, 0, 0, 0, 0, 0, 255, 255, 255,
            0x2C, 0, 0, 0, 0, 120, 0, 120, 0, 0, 2, 2, 0x4C, 0x01, 0, 0x3B
        ];

        var (bytes, contentType, _) = await Process(gif, ImageKind.Avatar);

        Assert.Equal(gif, bytes);
        Assert.Equal("image/gif", contentType);
    }

    [Fact]
    public async Task Camera_orientation_is_applied_to_the_pixels()
    {
        // Stored 600x400 with the left half red; orientation 6 means "rotate 90° clockwise to view".
        var jpeg = Encode(600, 400, SKEncodedImageFormat.Jpeg,
            canvas => canvas.DrawRect(0, 0, 300, 400, new SKPaint { Color = SKColors.Red }));
        byte[] exif =
        [
            0xFF, 0xE1, 0x00, 0x22, .. "Exif\0\0"u8,
            .. "MM"u8, 0x00, 0x2A, 0x00, 0x00, 0x00, 0x08,
            0x00, 0x01, 0x01, 0x12, 0x00, 0x03, 0x00, 0x00, 0x00, 0x01, 0x00, 0x06, 0x00, 0x00,
            0x00, 0x00, 0x00, 0x00
        ];

        var (bytes, _, _) = await Process([.. jpeg[..2], .. exif, .. jpeg[2..]], ImageKind.Background);

        using var result = SKBitmap.Decode(bytes);
        Assert.Equal((400, 600), (result.Width, result.Height));
        Assert.True(result.GetPixel(200, 100).Red > 200, "the red half should end up on top");
        Assert.True(result.GetPixel(200, 500).Blue > 200, "the blue half should end up at the bottom");
    }
}
