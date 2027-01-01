"use client";

import { type ReactNode, useState } from "react";
import Link from "next/link";
import gigs from "../../data/gigs.json";
import { Icon } from "../components/Icon";
import { getGigDateParts, getGigIso, getResponsiveImageSrcSet, getVenue, isPastGig, sortGigsByDate, type Gig } from "../lib/gigs";
import { useToday } from "../lib/useToday";
import { ImageViewer } from "./ImageViewer";
import styles from "./archive.module.css";

const sections = ["Photos", "Videos", "Posters"] as const;
export type Section = (typeof sections)[number];

type ArchiveProps = {
  section: Section;
  buildDay: string;
  photoCount: number;
  videoCount: number;
  children?: ReactNode;
};

export function ArchiveContent({ section, buildDay, photoCount, videoCount, children }: ArchiveProps) {
  const today = useToday(buildDay);
  const past = sortGigsByDate(gigs.events.filter(gig => isPastGig(gig, today)), "descending");
  const counts = { Photos: photoCount, Videos: videoCount, Posters: past.length };

  return (
    <>
      <header className={`mast scene-mast ${styles.concert}`}>
        <div className={`wrap ${styles.mast}`}>
          <h1>Live archive</h1>
          <nav aria-label="Live archive" className={styles.tabs}>
            {sections.map(label => (
              <Link key={label} href={"/" + label.toLowerCase()} aria-current={label === section ? "page" : undefined}>
                {label} <span>{counts[label]}</span>
              </Link>
            ))}
          </nav>
        </div>
      </header>
      {section === "Posters" ? <Posters gigs={past} /> : children}
    </>
  );
}

function Posters({ gigs }: { gigs: Gig[] }) {
  const [selected, setSelected] = useState<number | null>(null);
  return (
    <section className={`wrap ${styles.posters}`} aria-label="Concert posters">
      {gigs.map((gig, index) => {
        const date = getGigIso(gig);
        return (
          <article key={date}>
            <button type="button" aria-haspopup="dialog" aria-label={`Enlarge ${gig.title} poster`}
              onClick={() => setSelected(index)}>
              <img src={gig.image} srcSet={getResponsiveImageSrcSet(gig.image)}
                sizes="(max-width: 760px) 44vw, min(21vw, 340px)"
                width={gig.imageWidth} height={gig.imageHeight} loading="lazy" alt={`${gig.title} poster`} />
            </button>
            <h2><Link className="action" href={`/gigs/${date}`}>{gig.title} <Icon name="arrow-right" /></Link></h2>
            <time dateTime={date}>{getGigDateParts(gig).label}</time>
          </article>
        );
      })}
      {selected !== null && (
        <ImageViewer initial={selected} onClose={() => setSelected(null)}
          images={gigs.map(gig => ({
            src: gig.flyer,
            thumbnail: gig.image.replace(".webp", "-320.webp"),
            alt: `${gig.title} poster`,
            caption: `${gig.title} · ${getVenue(gig).city} · ${getGigDateParts(gig).label}`,
          }))} />
      )}
    </section>
  );
}
