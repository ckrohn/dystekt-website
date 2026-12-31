"use client";

import gigs from "../../data/gigs.json";
import { Icon } from "../components/Icon";
import { PageHeader } from "../components/PageHeader";
import { isPastGig, sortGigsByDate } from "../lib/gigs";
import { useToday } from "../lib/useToday";
import { GigCard } from "./GigCard";

export function GigLists({ buildDay }: { buildDay: string }) {
  const today = useToday(buildDay);
  const upcoming = sortGigsByDate(gigs.events.filter((gig) => !isPastGig(gig, today)));
  const past = sortGigsByDate(gigs.events.filter((gig) => isPastGig(gig, today)), "descending");

  return (
    <>
      <PageHeader title={gigs.title} intro={gigs.eyebrow.split(" / ").pop()}>
        {past.length > 0 && upcoming.length > 0 && (
          <a className="action jump" href="#past">Past shows <Icon name="arrow-down" /></a>
        )}
      </PageHeader>
      {[
        { id: "upcoming", title: gigs.intro, events: upcoming },
        { id: "past", title: "Past shows", events: past },
      ].map(({ id, title, events }) => events.length > 0 && (
        <section key={id} id={id} className="shows wrap" aria-labelledby={`${id}-gigs-title`}>
          <div className="section-title"><h2 id={`${id}-gigs-title`}>{title}</h2></div>
          {events.map((gig, index) => (
            <GigCard key={gig.startDate} gig={gig} eager={index === 0} archived={id === "past"} />
          ))}
        </section>
      ))}
    </>
  );
}
