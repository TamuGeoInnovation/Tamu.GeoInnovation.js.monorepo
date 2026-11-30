import { pictureMarkerImageSize, sizePictureMarker } from './picture-marker-size';

/** A PNG's first bytes, as a data URL: the signature and an IHDR chunk saying `width` by `height`. Enough to be read. */
function png(width: number, height: number): string {
  const bytes = Buffer.alloc(33);

  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(bytes, 0);
  bytes.writeUInt32BE(13, 8);
  bytes.write('IHDR', 12, 'ascii');
  bytes.writeUInt32BE(width, 16);
  bytes.writeUInt32BE(height, 20);

  return `data:image/png;base64,${bytes.toString('base64')}`;
}

/** #2492: the athletics services declare their picture markers square, for images taller than wide. */
describe('pictureMarkerImageSize', () => {
  it.each([
    [58, 73],
    [60, 73],
    [32, 40]
  ])('reads a %i x %i image from its data URL', (width, height) => {
    expect(pictureMarkerImageSize(png(width, height))).toEqual({ width, height });
  });

  it('reads nothing from an image that is not a PNG data URL', () => {
    expect(pictureMarkerImageSize('https://example.test/icon.png')).toBeNull();
    expect(pictureMarkerImageSize('data:image/gif;base64,R0lGODlhAQABAAAAACw=')).toBeNull();
    expect(pictureMarkerImageSize(undefined)).toBeNull();
  });
});

describe('sizePictureMarker', () => {
  it("keeps a marker declared 25 x 25 at its height, and gives it its 58 x 73 image's width", () => {
    const marker = { type: 'picture-marker', url: png(58, 73), width: 25, height: 25 };

    sizePictureMarker(marker, { preserveAspectRatio: true });

    expect(marker).toMatchObject({ width: 19.9, height: 25 });
  });

  it('does the same for the 60 x 73 and 32 x 40 images, at their own declared heights', () => {
    const shuttle = { type: 'picture-marker', url: png(60, 73), width: 28, height: 28 };
    const alert = { type: 'picture-marker', url: png(32, 40), width: 20, height: 20 };

    sizePictureMarker(shuttle, { preserveAspectRatio: true });
    sizePictureMarker(alert, { preserveAspectRatio: true });

    expect(shuttle).toMatchObject({ width: 23, height: 28 });
    expect(alert).toMatchObject({ width: 16, height: 20 });
  });

  it('leaves a marker already in its image shape as it is, so a corrected service needs nothing', () => {
    const marker = { type: 'picture-marker', url: png(58, 73), width: 19.9, height: 25 };

    sizePictureMarker(marker, { preserveAspectRatio: true });

    expect(marker).toMatchObject({ width: 19.9, height: 25 });
  });

  it('still sets a fixed size where the hint gives one, as before', () => {
    const marker = { type: 'picture-marker', url: png(58, 73), width: 25, height: 25 };

    sizePictureMarker(marker, { width: 25, height: 30, preserveAspectRatio: true });

    expect(marker).toMatchObject({ width: 25, height: 30 });
  });

  it('leaves anything that is not a picture marker, or has no readable image, alone', () => {
    const simple = { type: 'simple-marker', width: 25, height: 25 };
    const remote = { type: 'picture-marker', url: 'https://example.test/icon.png', width: 25, height: 25 };

    sizePictureMarker(simple, { preserveAspectRatio: true });
    sizePictureMarker(remote, { preserveAspectRatio: true });

    expect(simple).toMatchObject({ width: 25, height: 25 });
    expect(remote).toMatchObject({ width: 25, height: 25 });
  });

  it('does nothing without preserveAspectRatio or a size', () => {
    const marker = { type: 'picture-marker', url: png(58, 73), width: 25, height: 25 };

    sizePictureMarker(marker, {});

    expect(marker).toMatchObject({ width: 25, height: 25 });
  });
});
