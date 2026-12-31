import Link from "next/link";
import gigs from "../../data/gigs.json";
import { Icon } from "../components/Icon";
import { getGigIso, getVenue } from "../lib/gigs";
import { getVideoDate, videos } from "../lib/videos";

export function VideoGallery() {
  return (
    <section className="video-grid wrap" aria-label="Live gig videos">
      <p className="visually-hidden">From the stage. Watch our live gigs.</p>
      {videos.map((video) => {
        const gig = gigs.events.find((event) => getGigIso(event) === video.date);
        const venue = gig && getVenue(gig);
        const url = new URL(video.url);
        const videoId = url.searchParams.get("v") ?? url.pathname.split("/").pop();
        return (
          <article className="video" key={video.url}>
            <a href={video.url} target="_blank" rel="noopener noreferrer"
              aria-label={`Watch ${video.name}, ${getVideoDate(video)} on YouTube (opens in a new tab)`}>
              <div className="video-img">
                {gig && <img src={gig.image} alt="" loading="lazy" />}
                <div className="thumb" style={{ backgroundImage: `url(https://i.ytimg.com/vi/${videoId}/hqdefault.jpg)` }} />
                <span><Icon name="play" /></span>
              </div>
              <div className="video-baseline">
                <time dateTime={video.date}>
                  {new Date(video.date + "T12:00:00").toLocaleDateString("en-GB", { dateStyle: "long" })}
                </time>
              </div>
              <h2>{video.name}</h2>
              {venue && <p className="venue"><Icon name="map-pin" />{venue.name} · {venue.city}</p>}
            </a>
            <div className="video-actions">
              <a className="action" href={video.url} target="_blank" rel="noopener noreferrer">
                Watch on YouTube <Icon name="arrow-up-right" />
              </a>
              {gig && <Link className="action" href={`/gigs/${video.date}`}>Event details <Icon name="arrow-right" /></Link>}
            </div>
          </article>
        );
      })}
    </section>
  );
}
