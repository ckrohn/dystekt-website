import { pageMetadata, siteUrl } from "../lib/metadata";
import { Icon } from "../components/Icon";
import { ZoomImage } from "../components/ZoomImage";
import { photoAlbums, photoPath, photoSources } from "../lib/photos";
import { DownloadLink } from "../components/DownloadLink";
import { fileSize } from "../lib/files";
import { AudioPlayer } from "./AudioPlayer";
import { JsonLd } from "../components/JsonLd";
import { bandId } from "../lib/structured-data";
import music from "../../data/music.json";
import { Breadcrumbs } from "../components/Breadcrumbs";

export const metadata = pageMetadata({
  path: "/music",
  title: "Sneak Peek — Dystekt Music",
  description: "Listen to Sneak Peek, a work in progress from Dystekt’s first EP, or download the lossless FLAC recording.",
});

const date = "2026-12-17";
const album = photoAlbums[date];
const guitar = album.photos.find(photo => photo.id === "white-guitar")!;

export default function MusicPage() {
  const artwork: string | null = music.artwork;
  const src = artwork ?? photoPath(date, guitar);
  const alt = artwork ? music.title.join(" ") + " cover" : guitar.alt;
  return (
    <main className="music">
      <JsonLd data={music.tracks.map(track => ({
        "@context": "https://schema.org",
        "@type": "MusicRecording",
        name: track.name,
        byArtist: { "@id": bandId },
        url: `${siteUrl}/music`,
        audio: {
          "@type": "AudioObject",
          contentUrl: `${siteUrl}${track.file}`,
          encodingFormat: track.mimeType,
        },
      }))} />
      <Breadcrumbs items={[{ name: "Dystekt", href: "/" }, { name: "Music", href: "/music" }]} showNavigation={false} />
      <section className="record wrap">
        <div className={artwork ? "record-art cover" : "record-art"}>
          <ZoomImage variant="preview" src={src} alt={alt}>
            <img src={src} srcSet={artwork ? undefined : photoSources(date, guitar)}
              sizes="(max-width: 760px) 125vw, min(86vw, 1500px)" alt={alt} fetchPriority="high" />
          </ZoomImage>
          {!artwork && album.credit && (
            <a className="art-credit" href={`https://www.instagram.com/${album.credit}`} target="_blank" rel="noreferrer">
              Photo by @{album.credit}
            </a>
          )}
        </div>
        <div className="track">
          <p className="eyebrow">{music.eyebrow}</p>
          <h1>{music.title.join(" ")}</h1>
          {music.tracks.map((track) => (
            <div key={track.file}>
              {track.name !== music.title.join(" ") && <h2>{track.name}</h2>}
              <p className="meta">{track.artist} <i /> {music.release}</p>
              <AudioPlayer track={track} />
              <div className="save">
                <DownloadLink item={track} />
                <span>{track.format.split("/").pop()?.trim()} · {fileSize(track.file)}</span>
              </div>
            </div>
          ))}
          <p className="note">{music.note}</p>
          <a className="action" href={music.followUrl} target="_blank" rel="noreferrer">
            {music.followLabel} <Icon name="arrow-up-right" />
          </a>
        </div>
      </section>
    </main>
  );
}
