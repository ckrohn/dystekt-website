import { getGigDateParts, getGigIso, type Gig } from "../lib/gigs";

export function GigDate({ gig, weekday = false }: { gig: Gig; weekday?: boolean }) {
  const date = getGigDateParts(gig);
  return (
    <time className="stamp" dateTime={getGigIso(gig)} aria-label={weekday ? `${date.weekday}, ${date.label}` : date.label}>
      <b>{date.day}</b>
      <span>{date.shortMonth}<br /> {date.year}</span>
      {weekday && <em>{date.weekday}</em>}
    </time>
  );
}
