import type { TextureSpec } from './shader-bindings.ts';

export const WHITE_TEXEL = new Uint8Array([255, 255, 255, 255]);

// Keep compressed source bytes shared across mounts and edits. Decoded images belong to
// one upload and are closed immediately; neither payloads nor this cache own GPU objects.
const textureImages = new Map<string, Promise<Blob>>();
export async function textureImage(spec: TextureSpec): Promise<ImageBitmap | null> {
  if (spec.imageUrl === undefined) return null;
  if (spec.dim !== '2d' || spec.sample !== 'float' || spec.layers !== 1 || spec.pass !== undefined)
    throw new Error(`'${spec.name}' image requires a single-layer float 2D texture`);
  let bytes = textureImages.get(spec.imageUrl);
  if (!bytes) {
    const url = spec.imageUrl;
    bytes = fetch(url).then((response) => {
      if (!response.ok)
        throw new Error(`Cannot load image for '${spec.name}' (${response.status})`);
      return response.blob();
    });
    textureImages.set(url, bytes);
    void bytes.catch(() => textureImages.delete(url));
  }
  try {
    return await createImageBitmap(await bytes, {
      premultiplyAlpha: 'none',
      colorSpaceConversion: 'none',
    });
  } catch (error) {
    // Discard undecodable bytes so the next mount can retry.
    textureImages.delete(spec.imageUrl);
    throw error;
  }
}
