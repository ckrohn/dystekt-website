import { ZoomImage } from "./ZoomImage";

const srcSet = [640, 960, 1440, 1920, 2560, 2880, 3840]
  .map((width) => `/media/dystekt-band-${width}.webp ${width}w`)
  .join(", ");

export function BandPhoto({ sizes, hero = false, logo = false }: {
  sizes: string;
  hero?: boolean;
  logo?: boolean;
}) {
  return (
    <ZoomImage variant={hero ? "portrait" : "preview"} src="/media/dystekt-band.jpg" alt="Dystekt band photograph">
      <img src="/media/dystekt-band-1920.webp" srcSet={srcSet} sizes={sizes}
        width={5647} height={3527} fetchPriority="high"
        alt="Dystekt standing in a brick alley" />
      {logo && <img className="logo" src="/media/dystekt-logo.svg" alt="Dystekt" width="2048" height="1365" />}
    </ZoomImage>
  );
}
