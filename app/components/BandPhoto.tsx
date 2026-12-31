const srcSet = [640, 960, 1440, 1920, 2560, 2880, 3840]
  .map((width) => `/media/dystekt-band-${width}.webp ${width}w`)
  .join(", ");

export function BandPhoto({ sizes }: { sizes: string }) {
  return (
    <img src="/media/dystekt-band-1920.webp" srcSet={srcSet} sizes={sizes}
      width={5647} height={3527} fetchPriority="high"
      alt="Dystekt standing in a brick alley" />
  );
}
