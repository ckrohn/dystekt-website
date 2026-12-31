"use client";

import Link from "next/link";
import gigs from "../../data/gigs.json";
import { getGigIso, getResponsiveImageSrcSet, getVenue, isPastGig, sortGigsByDate } from "../lib/gigs";
import { useToday } from "../lib/useToday";
import { GigDate } from "../gigs/GigDate";
import { Icon } from "./Icon";

export function NextGig({ buildDay }: { buildDay: string }) {
  const today = useToday(buildDay);
  const nextGig = sortGigsByDate(gigs.events).find((gig) => !isPastGig(gig, today));
  if (!nextGig) return null;

  const venue = getVenue(nextGig);
  const href = `/gigs/${getGigIso(nextGig)}`;

  return (
    <section className="next" aria-labelledby="next-show-title">
      <div className="wrap">
        <Link className="next-label" href="/gigs" title="All gigs">
          <GigDate gig={nextGig} />
          <span className="visually-hidden">View all gigs</span>
        </Link>
        <Link className="bill-art" href={href} aria-label={`Details for ${nextGig.title}`}>
          <img src={nextGig.image} srcSet={getResponsiveImageSrcSet(nextGig.image)} sizes="60px"
            width={nextGig.imageWidth} height={nextGig.imageHeight} alt="" />
        </Link>
        <div className="next-info">
          <h2 id="next-show-title"><Link href={href}>{nextGig.title}</Link></h2>
          <p>
            <span><Icon name="map-pin" /> {venue.name}, {venue.city}</span>
            <span><Icon name="clock" /> Doors {nextGig.doors} &nbsp; / &nbsp; Start {nextGig.start}</span>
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
