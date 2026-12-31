import type { Metadata } from "next";
import { Icon } from "../components/Icon";
import { BandPhoto } from "../components/BandPhoto";
import { DownloadLink } from "../components/DownloadLink";
import { fileSize } from "../lib/files";
import { AudioPlayer } from "./AudioPlayer";
import music from "../../data/music.json";
import { Breadcrumbs } from "../components/Breadcrumbs";
import { SiteFooter } from "../components/SiteFooter";
import { SiteHeader } from "../components/SiteHeader";

export const metadata: Metadata = {
  title: "Music",
  description: "Listen to the latest Dystekt sneak peek.",
  alternates: {
    canonical: "/music",
  },
};

export default function MusicPage() {
  return (
    <div className="site-shell">
      <SiteHeader />
      <main className="music">
        <Breadcrumbs items={[{ name: "Dystekt", href: "/" }, { name: "Music", href: "/music" }]} showNavigation={false} />
        <section className="record wrap">
          <div className="sleeve">
            <BandPhoto sizes="(max-width: 760px) min(78vw, 375px), min(39vw, 550px)" />
            <img className="logo" src="/media/dystekt-logo.svg" alt="Dystekt" />
          </div>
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
