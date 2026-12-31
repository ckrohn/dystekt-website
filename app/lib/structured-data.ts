import { members } from "../../data/lineup.json";
import { getGigDateParts, getGigIso, getOfferPrice, getVenue, isPastGig, type Gig } from "./gigs";
import { siteUrl } from "./metadata";

export const bandId = `${siteUrl}/#band`;

export const bandStructuredData = {
  "@context": "https://schema.org",
  "@type": "MusicGroup",
  "@id": bandId,
  name: "Dystekt",
  url: siteUrl,
  email: "mailto:contact@dystekt.band",
  contactPoint: {
    "@type": "ContactPoint",
    email: "contact@dystekt.band",
    contactType: "booking and press enquiries",
    areaServed: "Worldwide",
    availableLanguage: ["English", "German"],
  },
  description:
    "Dystekt is a five-piece melodic death metal band from Cologne, Germany.",
  genre: ["Melodic death metal", "Metalcore", "Thrash metal"],
  foundingDate: "2025-07",
  foundingLocation: {
    "@type": "City",
    name: "Cologne",
    alternateName: "Köln",
    containedInPlace: { "@type": "Country", name: "Germany" },
  },
  member: members.map(({ name, handle, photo }) => ({
    "@type": "Person",
    name,
    image: `${siteUrl}/media/${photo}.webp`,
    ...(handle ? { sameAs: `https://www.instagram.com/${handle}` } : {}),
  })),
  image: `${siteUrl}/media/dystekt-band-1440.webp`,
  logo: `${siteUrl}/media/dystekt-logo.svg`,
  sameAs: [
    "https://www.instagram.com/dystektofficial",
    "https://dystekt.bandcamp.com",
    "https://www.youtube.com/@Dystekt",
    "https://x.com/dystekt",
  ],
};

export const websiteStructuredData = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${siteUrl}/#website`,
  url: siteUrl,
  name: "Dystekt",
  alternateName: "Dystekt Band",
  inLanguage: "en",
  publisher: {
    "@id": bandId,
  },
};

export function getEventDescription(gig: Gig) {
  const venue = getVenue(gig);
  const others = gig.bands.map(band => band.name).filter(name => name.toLowerCase() !== "dystekt");
  const show = `Dystekt live at ${venue.name} in ${venue.city} on ${getGigDateParts(gig).label}`;
  if (!others.length) return `${show}.`;
  const lineup = new Intl.ListFormat("en-GB").format(others);
  return isPastGig(gig) ? `${show}, billed with ${lineup}.` : `${show} with ${lineup}.`;
}

export function getEventStructuredData(gig: Gig) {
  const venue = getVenue(gig);
  const eventUrl = `${siteUrl}/gigs/${getGigIso(gig)}`;

  return {
    "@context": "https://schema.org",
    "@type": "Event",
    "@id": `${eventUrl}#event`,
    name: gig.title,
    description: `${getEventDescription(gig)} Doors at ${gig.doors}. Show starts at ${gig.start}.`,
    startDate: gig.startDate,
    ...(gig.endDate ? { endDate: gig.endDate } : {}),
    ...(!isPastGig(gig) ? { eventStatus: "https://schema.org/EventScheduled" } : {}),
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    url: eventUrl,
    image: [`${siteUrl}${gig.image}`],
    ...(gig.website ? { sameAs: gig.website } : {}),
    offers: {
      "@type": "Offer",
      ...(gig.ticketType ? { name: gig.ticketType } : {}),
      url: gig.ticket ?? eventUrl,
      price: getOfferPrice(gig),
      priceCurrency: "EUR",
    },
    ...(gig.organizer ? {
      organizer: {
        "@type": "Organization",
        name: gig.organizer,
      },
    } : {}),
    location: {
      "@type": "Place",
      name: venue.name,
      address: {
        "@type": "PostalAddress",
        streetAddress: venue.street,
        postalCode: venue.postalCode,
        addressLocality: venue.city,
        addressCountry: venue.country,
      },
    },
    performer: gig.bands.map((band) => ({
      "@type": "MusicGroup",
      ...(band.name.toLowerCase() === "dystekt"
        ? { "@id": bandId, url: siteUrl, email: "mailto:contact@dystekt.band" }
        : {}),
      name: band.name,
      ...(band.instagram ? { sameAs: band.instagram } : {}),
    })),
  };
}
