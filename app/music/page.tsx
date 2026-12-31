import { pageMetadata, siteUrl } from "../lib/metadata";
import { Icon } from "../components/Icon";
import { BandPhoto } from "../components/BandPhoto";
import { DownloadLink } from "../components/DownloadLink";
import { fileSize } from "../lib/files";
import { AudioPlayer } from "./AudioPlayer";
import { JsonLd } from "../components/JsonLd";
import { bandId } from "../lib/structured-data";
import music from "../../data/music.json";
import { Breadcrumbs } from "../components/Breadcrumbs";
import { SiteFooter } from "../components/SiteFooter";
import { SiteHeader } from "../components/SiteHeader";

export const metadata = pageMetadata({
  path: "/music",
  title: "Sneak Peek — Dystekt Music",
  description: "Listen to Sneak Peek, a work in progress from Dystekt’s first EP, or download the lossless FLAC recording.",
});

export default function MusicPage() {
  return (
    <div className="site-shell">
      <SiteHeader />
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
          <BandPhoto logo sizes="(max-width: 760px) 105vw, min(65vw, 1180px)" />
          <div className="track">
            <h1>{music.title.join(" ")}</h1>
            {music.tracks.map((track) => (
              <div key={track.file}>
                {track.name !== music.title.join(" ") && <h2>{track.name}</h2>}
                <p className="meta">{track.artist} <i /> {music.release} <i /> {track.format}</p>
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
      <SiteFooter />
    </div>
  );
}
