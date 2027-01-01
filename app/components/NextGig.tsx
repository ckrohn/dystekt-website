"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import gigs from "../../data/gigs.json";
import { getGigIso, getResponsiveImageSrcSet, getVenue, isPastGig, sortGigsByDate } from "../lib/gigs";
import { useToday } from "../lib/useToday";
import { GigDate } from "../gigs/GigDate";
import { Icon } from "./Icon";

function useNextGig(buildDay: string) {
  const today = useToday(buildDay);
  return sortGigsByDate(gigs.events).find((gig) => !isPastGig(gig, today));
}

export function ShowLink({ buildDay }: { buildDay: string }) {
  return useNextGig(buildDay)
    ? <a className="live-link" href="#next-show">Upcoming shows <Icon name="arrow-down" /></a>
    : <Link className="live-link" href="/gigs">All shows <Icon name="arrow-right" /></Link>;
}

export function NextGig({ buildDay }: { buildDay: string }) {
  const nextGig = useNextGig(buildDay);
  if (!nextGig) return null;

  const venue = getVenue(nextGig);
  const href = `/gigs/${getGigIso(nextGig)}`;

  return (
    <section className="next" id="next-show" tabIndex={-1} aria-labelledby="next-show-title">
      <div className="wrap">
        <Link className="next-label" href="/gigs" title="All gigs">
          <span className="next-kicker">Next show</span>
          <GigDate gig={nextGig} />
          <span className="visually-hidden">View all gigs</span>
        </Link>
        <Link className="bill-art" style={{ "--poster-glow": nextGig.glow } as CSSProperties} href={href} aria-label={`Details for ${nextGig.title}`}>
          <img src={nextGig.image} srcSet={getResponsiveImageSrcSet(nextGig.image)} sizes="60px"
            width={nextGig.imageWidth} height={nextGig.imageHeight} alt="" />
        </Link>
        <div className="next-info">
          <h2 id="next-show-title"><Link href={href}>{nextGig.title}</Link></h2>
          <p>
            <span><Icon name="map-pin" /> {venue.name}, {venue.city}</span>
            <span><Icon name="clock" /> Doors {nextGig.doors} / Start&nbsp;{nextGig.start}</span>
          </p>
        </div>
        <Link className="action" href={href} aria-label="Next show details">Show details <Icon name="arrow-right" /></Link>
        {nextGig.ticket && (
          <a className="tickets" href={nextGig.ticket} target="_blank" rel="noopener noreferrer">
            Tickets <Icon name="arrow-up-right" />
          </a>
        )}
      </div>
    </section>
  );
}
