import Link from "next/link";
import gigs from "../../data/gigs.json";
import { Icon } from "../components/Icon";
import { getGigIso } from "../lib/gigs";
import { getVideoDate, videos } from "../lib/videos";

export function VideoGallery() {
  return (
    <section className="video-grid wrap" aria-label="Live gig videos">
      {videos.map((video) => {
        const gig = gigs.events.find((event) => getGigIso(event) === video.date);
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
                <span>Watch on YouTube <Icon name="arrow-up-right" /></span>
              </div>
              <h2>{video.name}</h2>
            </a>
            {gig && <Link className="action" href={`/gigs/${video.date}`}>Event details <Icon name="arrow-right" /></Link>}
          </article>
        );
      })}
    </section>
  );
}
