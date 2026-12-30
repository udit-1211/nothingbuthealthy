// `next/image` loader for the static export. Unsplash URLs are resized by
// Unsplash's own CDN through its `w`/`h` params, so each `<Image>` gets a
// responsive `srcset` without a Next.js image server. Every other `src` is
// returned unchanged.
//
// The `w`/`h` in the authored URL define the crop and the largest size served:
// smaller widths keep the same aspect ratio and the authored `q`.
export default function imageLoader({
  src,
  width,
}: {
  src: string;
  width: number;
  quality?: number;
}): string {
  if (!src.startsWith("https://images.unsplash.com/")) return src;

  const url = new URL(src);
  const maxWidth = Number(url.searchParams.get("w"));
  if (!maxWidth) {
    url.searchParams.set("w", String(width));
    return url.toString();
  }

  const targetWidth = Math.min(width, maxWidth);
  const height = Number(url.searchParams.get("h"));
  url.searchParams.set("w", String(targetWidth));
  if (height) {
    url.searchParams.set("h", String(Math.round((targetWidth * height) / maxWidth)));
  }
  return url.toString();
}
