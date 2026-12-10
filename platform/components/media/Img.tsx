/* AIC Creator Platform: an image from public/images with its WebP widths, as the static build wrote it
   (site/tools/build.py img_tag): a picture with a WebP source whose srcset lists the real derivatives, and the
   original as the img fallback with its true width and height. Never upscaled; sizes come from the layout. */
import manifest from '@/lib/data/source/image-manifest.json';
import type { ImageEntry } from '@/lib/types';

const IMAGES = manifest as unknown as Record<string, ImageEntry>;

export type ImgProps = {
  /** path under public/images, as in the manifest: "creators/creator-gimbal-grey.jpg", or a post thumbnail's https
      address from Instagram or Facebook */
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  loading?: 'lazy' | 'eager';
  fetchPriority?: 'high' | 'low' | 'auto';
};

export function srcSetFor(src: string): string {
  const e = IMAGES[src];
  if (!e) throw new Error('image not in manifest: ' + src);
  const folder = src.slice(0, src.lastIndexOf('/'));
  return e.webp.map((d) => '/images/' + folder + '/' + d.file + ' ' + d.w + 'w').join(', ');
}

export function Img({ src, alt, className, sizes = '100vw', loading = 'lazy', fetchPriority }: ImgProps) {
  /* a post's thumbnail from Instagram or Facebook (their CDN address, read by the Meta sync): a plain img, sent
     without a Referer so the app's addresses don't travel to Meta's servers */
  if (/^https:\/\//.test(src)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- a remote thumbnail with no derivatives; images are unoptimized
      <img
        className={className}
        src={src}
        alt={alt}
        loading={loading === 'lazy' ? 'lazy' : undefined}
        fetchPriority={fetchPriority}
        decoding="async"
        referrerPolicy="no-referrer"
      />
    );
  }
  const e = IMAGES[src];
  if (!e) throw new Error('image not in manifest: ' + src);
  const srcset = srcSetFor(src);
  const img = (
    // eslint-disable-next-line @next/next/no-img-element -- picture and srcset from the image manifest, as the design ships them; images are unoptimized
    <img
      className={className}
      src={'/images/' + src}
      width={e.width}
      height={e.height}
      alt={alt}
      loading={loading === 'lazy' ? 'lazy' : undefined}
      fetchPriority={fetchPriority}
      decoding="async"
    />
  );
  if (!srcset) return img;
  return (
    <picture>
      <source type="image/webp" srcSet={srcset} sizes={sizes} />
      {img}
    </picture>
  );
}
