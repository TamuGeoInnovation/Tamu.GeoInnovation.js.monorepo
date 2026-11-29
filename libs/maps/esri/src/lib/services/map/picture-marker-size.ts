/**
 * A picture marker's image size, in pixels, from its PNG data URL; null for any other image, or one that cannot be read.
 *
 * A service publishes a picture marker's image as `imageData` inside its renderer, and ArcGIS hands it on as a
 * `data:image/png;base64,` URL, so the image's own size is in the first bytes of the URL: a PNG's IHDR chunk holds its
 * width and height at bytes 16 and 20. Read here so the map can draw a marker in its image's shape when the service
 * declares another (#2492), without loading the image or writing its size into a definition.
 */
export function pictureMarkerImageSize(url: string | null | undefined): { width: number; height: number } | null {
  const match = /^data:image\/png;base64,([A-Za-z0-9+/=]+)/.exec(url ?? '');

  if (!match) {
    return null;
  }

  // The first 24 bytes are the signature, the IHDR chunk's length and type, then width and height: 32 base64 characters.
  let bytes: string;

  try {
    bytes = atob(match[1].slice(0, 32));
  } catch {
    return null;
  }

  if (bytes.length < 24 || bytes.slice(1, 4) !== 'PNG') {
    return null;
  }

  const uint32 = (at: number) =>
    ((bytes.charCodeAt(at) << 24) >>> 0) +
    (bytes.charCodeAt(at + 1) << 16) +
    (bytes.charCodeAt(at + 2) << 8) +
    bytes.charCodeAt(at + 3);

  const width = uint32(16);
  const height = uint32(20);

  return width > 0 && height > 0 ? { width, height } : null;
}

/**
 * Sizes a layer's picture marker by its `legend` hint, as the map draws it: a fixed `width` and `height` where the hint
 * gives them; otherwise, with `preserveAspectRatio`, the marker keeps its declared height and takes its width from its
 * own image, to a tenth of a point (#2492). Anything that is not a picture marker, or one whose image cannot be read, is
 * left as it is.
 */
export function sizePictureMarker(
  symbol: unknown,
  hint: { width?: number; height?: number; preserveAspectRatio?: boolean }
): void {
  if (!symbol || (symbol as { type?: string }).type !== 'picture-marker') {
    return;
  }

  const target = symbol as { width?: number; height?: number; url?: string };

  if (hint.width !== undefined || hint.height !== undefined) {
    if (hint.width !== undefined) {
      target.width = hint.width;
    }
    if (hint.height !== undefined) {
      target.height = hint.height;
    }

    return;
  }

  const image = hint.preserveAspectRatio ? pictureMarkerImageSize(target.url) : null;

  if (image && target.height) {
    target.width = Math.round(((target.height * image.width) / image.height) * 10) / 10;
  }
}
