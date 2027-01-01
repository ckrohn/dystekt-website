import gigs from "../../data/gigs.json";
import { LiveArchive } from "../archive/LiveArchive";
import { getGigDateParts, getGigIso, getVenue, sortGigsByDate } from "../lib/gigs";
import { pageMetadata } from "../lib/metadata";
import { photoAlbums } from "../lib/photos";
import { ShowAlbum } from "./ShowAlbum";

export const metadata = pageMetadata({
  path: "/photos",
  title: "Live Photos — Dystekt",
  description: "See Dystekt live at FZW in Dortmund, Halle am Rhein and Valhalla Metal Pub in Cologne. Browse the concert photos by show.",
});

export default function PhotosPage() {
  const shows = sortGigsByDate(gigs.events, "descending").filter(gig => photoAlbums[getGigIso(gig)]);
  const mosaics = shows.filter(gig => photoAlbums[getGigIso(gig)].photos.length >= 4);
  return (
    <LiveArchive section="Photos">
      {shows.map((gig, index) => {
        const date = getGigIso(gig);
        const venue = getVenue(gig);
        return (
          <ShowAlbum key={date} date={date} title={gig.title} dateLabel={getGigDateParts(gig).label}
            venue={`${venue.name}, ${venue.city}`} album={photoAlbums[date]} first={index === 0}
            reverse={mosaics.indexOf(gig) % 2 === 1} />
        );
      })}
    </LiveArchive>
  );
}
