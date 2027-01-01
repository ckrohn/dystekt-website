import { getGigDateParts, getGigIso, type Gig } from "../lib/gigs";

export function GigDate({ gig }: { gig: Gig }) {
  const date = getGigDateParts(gig);
  return (
    <time className="stamp" dateTime={getGigIso(gig)} aria-label={`${date.weekday}, ${date.label}`}>
      <b>{date.day}</b>
      <span>{date.shortMonth}<br /> {date.year}</span>
    </time>
  );
}
