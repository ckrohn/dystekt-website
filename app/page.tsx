import { pageMetadata } from "./lib/metadata";
import { BandPhoto } from "./components/BandPhoto";
import { Lineup } from "./components/Lineup";
import { CompactPlayer } from "./music/AudioPlayer";
import { getToday } from "./lib/gigs";
import { NextGig, ShowLink } from "./components/NextGig";
import { SocialLinks } from "./components/SocialLinks";

export const metadata = pageMetadata({
  path: "/",
  title: "Dystekt — Melodic Death Metal from Cologne",
  description: "Meet Dystekt, a melodic death metal band from Cologne, Germany. Hear the first EP preview, see the line-up and find live dates, tickets and concert videos.",
});

export default function Home() {
  return (
    <main className="home">
      <section className="hero" aria-labelledby="hero-title">
        <BandPhoto hero sizes="(max-width: 760px) 108vw, min(100vw, 2290px)" />
        <div className="hero-copy">
          <h1 id="hero-title">
            <img className="logo" src="/media/dystekt-logo.svg" alt="Dystekt" width="2048" height="1365" />
          </h1>
          <ShowLink buildDay={getToday()} />
          <CompactPlayer />
        </div>
      </section>

      <NextGig buildDay={getToday()} />

      <section className="wrap band" aria-labelledby="intro-title">
        <div>
          <p className="eyebrow">The band</p>
          <h2 id="intro-title">Melodic<br /> death metal <span>from Cologne.</span></h2>
        </div>
        <div className="intro-body">
          <p>
            Dystekt formed in July 2025. Melodic guitars and brutal vocals cut
            through driving rhythms, with flashes of thrash and metalcore giving
            way to quieter, atmospheric passages.
          </p>
          <p>We’re working on our first EP.</p>
        </div>
      </section>

      <Lineup />

      <section className="follow" aria-labelledby="connect-title">
        <div className="wrap">
          <h2 id="connect-title">Follow the noise.</h2>
          <SocialLinks />
        </div>
      </section>
    </main>
  );
}
