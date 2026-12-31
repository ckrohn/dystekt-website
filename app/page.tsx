import type { Metadata } from "next";
import Link from "next/link";
import { BandPhoto } from "./components/BandPhoto";
import { Icon } from "./components/Icon";
import { ZoomImage } from "./components/ZoomImage";
import { getToday } from "./lib/gigs";
import { NextGig } from "./components/NextGig";
import { SiteFooter } from "./components/SiteFooter";
import { SiteHeader } from "./components/SiteHeader";
import { SocialLinks } from "./components/SocialLinks";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function Home() {
  return (
    <div className="site-shell">
      <SiteHeader />

      <main className="home">
        <section className="hero" aria-labelledby="hero-title">
          <ZoomImage variant="portrait" src="/media/dystekt-band.jpg" alt="Dystekt band photograph">
            <BandPhoto sizes="(max-width: 760px) 100vw, 73vw" />
          </ZoomImage>
          <div className="hero-copy">
            <h1 id="hero-title">
              <img className="logo" src="/media/dystekt-logo.svg" alt="Dystekt" width="2048" height="1365" />
            </h1>
            <p className="byline">Melodic death metal from Cologne, Germany</p>
            <div className="hero-cta">
              <Link className="button" href="/music"><Icon name="play" /> Hear the sneak peek</Link>
              <Link className="button outline" href="/gigs"><Icon name="calendar" /> Upcoming shows</Link>
            </div>
          </div>
        </section>

        <NextGig buildDay={getToday()} />

        <div className="wrap band">
          <section aria-labelledby="intro-title">
            <h2 id="intro-title">The band</h2>
            <div className="intro-body">
              <p>
                Dystekt is a five-piece melodic death metal band founded in July
                2025. Musically, the band combines hard-hitting riffs, melodic
                guitars and driving rhythms with brutal vocals.
              </p>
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
          <section aria-labelledby="members-title">
            <h2 id="members-title">Line-up</h2>
            <ul className="members-list">
              {[
                { name: "Thomas", role: "Vocals", handle: "ulebambule" },
                { name: "Chris", role: "Guitar", handle: "christekt" },
                { name: "Felix", role: "Guitar", handle: null },
                { name: "Dominik", role: "Drums", handle: "druminik_dystekt" },
                { name: "TBA", role: "Bass", handle: null },
              ].map((member) => (
                <li key={member.role + member.name}>
                  <div className="member-identity">
                    <h3>{member.name}</h3>
                    <p>{member.role}</p>
                  </div>
                  {member.handle && (
                    <a href={`https://www.instagram.com/${member.handle}`} target="_blank" rel="noopener noreferrer" aria-label={`${member.name} on Instagram (opens in a new tab)`}>
                      <span>@{member.handle}</span><span aria-hidden="true">↗</span>
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </div>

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
