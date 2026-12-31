import { pageMetadata } from "./lib/metadata";
import Link from "next/link";
import { BandPhoto } from "./components/BandPhoto";
import { Icon } from "./components/Icon";
import { Lineup } from "./components/Lineup";
import { CompactPlayer } from "./music/AudioPlayer";
import { getToday } from "./lib/gigs";
import { NextGig } from "./components/NextGig";
import { SiteFooter } from "./components/SiteFooter";
import { SiteHeader } from "./components/SiteHeader";
import { SocialLinks } from "./components/SocialLinks";

export const metadata = pageMetadata({
  path: "/",
  title: "Dystekt — Melodic Death Metal from Cologne",
  description: "Meet Dystekt, a melodic death metal band from Cologne, Germany. Hear the first EP preview, see the line-up and find live dates, tickets and concert videos.",
});

export default function Home() {
  return (
    <div className="site-shell">
      <SiteHeader />

      <main className="home">
        <section className="hero" aria-labelledby="hero-title">
          <BandPhoto hero sizes="(max-width: 760px) 108vw, min(100vw, 2290px)" />
          <div className="hero-copy">
            <h1 id="hero-title">
              <img className="logo" src="/media/dystekt-logo.svg" alt="Dystekt" width="2048" height="1365" />
            </h1>
            <Link className="live-link" href="/gigs">Upcoming shows <Icon name="arrow-down" /></Link>
            <CompactPlayer />
          </div>
        </section>

        <NextGig buildDay={getToday()} />

        <section className="wrap band" aria-labelledby="intro-title">
          <div>
            <h2 id="intro-title">The band</h2>
            <p className="intro-lead">
              Dystekt is a five-piece melodic death metal band founded in July
              2025. Musically, the band combines hard-hitting riffs, melodic
              guitars and driving rhythms with brutal vocals.
            </p>
            <p className="byline">Melodic death metal from Cologne, Germany</p>
          </div>
          <div className="intro-body">
            <p>
              The songs deliberately move between different styles of modern
              metal. Alongside intense, full-force passages, there are
              influences from metalcore and thrash metal as well as more
              atmospheric, melody-driven sections. The result is a varied
              sound that refuses to be tied to a single direction, while
              keeping its focus firmly rooted in melodic death metal.
            </p>
            <p>Dystekt is currently working on its first EP.</p>
          </div>
        </section>

        <Lineup />

        <section className="follow" aria-labelledby="connect-title">
          <div className="wrap">
            <h2 id="connect-title">Stay up to date.</h2>
            <SocialLinks />
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
