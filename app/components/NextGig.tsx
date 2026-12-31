"use client";

import Link from "next/link";
import gigs from "../../data/gigs.json";
import { getGigIso, getVenue, isPastGig, sortGigsByDate } from "../lib/gigs";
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
        <div className="next-label"><GigDate gig={nextGig} /></div>
        <div className="next-info">
          <h2 id="next-show-title"><Link href={href}>{nextGig.title}</Link></h2>
          <p>
            <span><Icon name="map-pin" /> {venue.name}, {venue.city}</span>
            <span><Icon name="clock" /> Doors {nextGig.doors} &nbsp; / &nbsp; Start {nextGig.start}</span>
          </p>
        </div>
        <Link className="action" href={href}>Next show details <Icon name="arrow-right" /></Link>
      </div>
    </section>
  );
}
