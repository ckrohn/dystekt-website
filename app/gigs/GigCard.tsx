import type { CSSProperties } from "react";
import Link from "next/link";
import { Icon } from "../components/Icon";
import { ZoomImage } from "../components/ZoomImage";
import {
  formatGigPrice, formatVenueAddress, getGigDateParts, getGigIso,
  getResponsiveImageSrcSet, getVenue, type Gig,
} from "../lib/gigs";
import { BandLinks } from "./BandLinks";
import { GigDate } from "./GigDate";
import { videos } from "../lib/videos";
import { photoAlbums } from "../lib/photos";

type GigCardProps = {
  gig: Gig;
  archived: boolean;
  eager: boolean;
  detail?: boolean;
  postId?: string;
};

export function GigCard({ gig, archived, eager, detail = false, postId }: GigCardProps) {
  const venue = getVenue(gig);
  const iso = getGigIso(gig);
  const href = `/gigs/${iso}`;
  const date = getGigDateParts(gig);
  const recording = videos.find(video => video.date === iso);
  const photoCount = photoAlbums[iso]?.photos.length;
  const style = { "--poster-glow": gig.glow } as CSSProperties;
  const flyer = (
    <ZoomImage variant="flyer" src={gig.flyer} alt={`flyer for ${gig.title}`}>
      <img
        src={gig.image}
        srcSet={getResponsiveImageSrcSet(gig.image)}
        sizes={detail
          ? "(max-width: 760px) min(74vw, 320px), min(33vw, 450px)"
          : archived ? "80px" : "(max-width: 760px) 30vw, (max-width: 1180px) 26vw, min(18vw, 275px)"}
        width={gig.imageWidth}
        height={gig.imageHeight}
        loading={eager ? "eager" : "lazy"}
        alt={`${gig.title} event flyer`}
      />
    </ZoomImage>
  );

  if (archived && !detail) {
    return (
      <article className="gig-row" style={style}>
        <GigDate gig={gig} />
        {flyer}
        <div className="gig-body">
          <h3><Link href={href}>{gig.title}</Link></h3>
          <p className="venue">{venue.name} · {venue.city}</p>
          <div className="gig-actions">
            {recording && (
              <a className="action watch" href={recording.url} target="_blank" rel="noreferrer"
                aria-label={`Watch ${gig.title} on YouTube`}><Icon name="play" /> Video</a>
            )}
            {photoCount && (
              <Link className="action photo-link" href={`/photos#show-${iso}`}>
                {photoCount} {photoCount === 1 ? "photo" : "photos"} <Icon name="arrow-right" />
              </Link>
            )}
            <Link className="action" href={href}>Details <Icon name="arrow-right" /></Link>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className={detail ? "show" : "gig-row"} style={style}>
      {!detail && <GigDate gig={gig} />}
      {!detail && flyer}
      <div className="gig-body">
        {detail ? (
          <>
            <h1>{gig.title}</h1>
            <time className="event-date" dateTime={iso}>{date.weekday}, {date.label}</time>
            <p className="venue"><Icon name="map-pin" />Dystekt live at {venue.name} in {venue.city}.</p>
          </>
        ) : (
          <>
            <h3><Link href={href}>{gig.title}</Link></h3>
            <p className="venue"><b>{date.weekday}</b>{venue.name} · {venue.city}</p>
          </>
        )}
        <dl>
          <div>
            <dt>Doors / Start</dt>
            <dd>{gig.doors} / {gig.start}{gig.endDate && ` · End ${gig.endDate.slice(11, 16)}`}</dd>
          </div>
          <div><dt>{gig.ticketType ?? "Entry"}</dt><dd>{formatGigPrice(gig)}</dd></div>
          <div><dt>Address</dt><dd>{formatVenueAddress(venue)}, {venue.country}</dd></div>
          <div><dt>Line-up</dt><dd><BandLinks bands={gig.bands} /></dd></div>
          {detail && gig.organizer && <div><dt>Organizer</dt><dd>{gig.organizer}</dd></div>}
        </dl>
        <div className="gig-actions">
          {recording && (
            <a className="action" href={recording.url} target="_blank" rel="noopener noreferrer">
              <Icon name="play" /> Watch on YouTube <Icon name="arrow-up-right" />
            </a>
          )}
          {!archived && (gig.ticket ? (
            <a className="tickets" aria-label={`Presale tickets for ${gig.title}`} href={gig.ticket} target="_blank" rel="noreferrer">
              Tickets <Icon name="arrow-up-right" />
            </a>
          ) : (
            <span>{gig.presalePrice !== null ? "Presale link coming soon" : "Door tickets · no presale listed"}</span>
          ))}
          {gig.website && (
            <a className="action" href={gig.website} target="_blank" rel="noreferrer">
              Event website <Icon name="arrow-up-right" />
            </a>
          )}
          {photoAlbums[iso] && (
            <Link className="action" href={`/photos#show-${iso}`}>
              Live photos <Icon name="arrow-right" />
            </Link>
          )}
          {postId && (
            <Link className="action" href={`/instagram#${postId}`}>
              Instagram post <Icon name="arrow-right" />
            </Link>
          )}
          {!detail && <Link className="action" href={href}>Show details <Icon name="arrow-right" /></Link>}
          {detail && archived && <span className="archive">Past show</span>}
        </div>
      </div>
      {detail && flyer}
    </article>
  );
}
