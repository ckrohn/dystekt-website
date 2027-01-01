import gigs from "../../data/gigs.json";

export type Gig = (typeof gigs.events)[number] & {
  earlyBirdPrice?: number | null;
  ticketType?: string;
};
export type Venue = (typeof gigs.venues)[number];

const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const;

export function getResponsiveImageSrcSet(src: string) {
  const extensionIndex = src.lastIndexOf(".");
  const base = src.slice(0, extensionIndex);
  return [320, 480, 720, 1000]
    .map((width) => `${base}-${width}.webp ${width}w`)
    .join(", ");
}

export function getGigIso(gig: Gig) {
  return gig.startDate.slice(0, 10);
}

export function getLocalDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
}

// Local calendar dates keep a show upcoming through the entire day.
export function getToday() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export function isPastGig(gig: Gig, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  return getLocalDate(getGigIso(gig)) < today;
}

export function sortGigsByDate(events: Gig[], direction: "ascending" | "descending" = "ascending") {
  return [...events].sort((first, second) => {
    const difference = getLocalDate(getGigIso(first)).getTime() - getLocalDate(getGigIso(second)).getTime();
    return direction === "ascending" ? difference : -difference;
  });
}

export function getGigDateParts(gig: Gig) {
  const [year, month, day] = getGigIso(gig).split("-");

  return {
    day,
    weekday: getLocalDate(getGigIso(gig)).toLocaleDateString("en-GB", { weekday: "long" }),
    month,
    year,
    shortYear: year.slice(-2),
    shortMonth: monthNames[Number(month) - 1].slice(0, 3),
    label: `${Number(day)} ${monthNames[Number(month) - 1]} ${year}`,
  };
}

export function getVenue(gig: Gig): Venue {
  const venue = gigs.venues.find((entry) => entry.id === gig.venueId);

  if (!venue) {
    throw new Error(`Unknown venue ID "${gig.venueId}" for "${gig.title}"`);
  }

  return venue;
}

export function getOfferPrice(gig: Gig) {
  const price = gig.earlyBirdPrice ?? gig.presalePrice ?? gig.doorPrice;

  if (price === null) {
    throw new Error(`No ticket price configured for "${gig.title}"`);
  }

  return price;
}

export function formatGigPrice(gig: Gig) {
  const prices = [];
  if (gig.earlyBirdPrice != null) prices.push(`${gig.earlyBirdPrice} € early bird`);
  if (gig.presalePrice !== null) prices.push(`${gig.presalePrice} € advance`);
  if (!prices.length) return `${getOfferPrice(gig)}\u00a0€ at the door`;
  if (gig.doorPrice !== null) prices.push(`${gig.doorPrice} € door`);
  // Let mobile listings wrap between ticket types without splitting a price from its label.
  return prices.map(price => price.replaceAll(" ", "\u00a0")).join("\u00a0· ");
}

export function formatVenueAddress(venue: Venue) {
  return `${venue.street}, ${venue.postalCode} ${venue.city}`;
}
