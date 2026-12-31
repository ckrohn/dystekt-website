"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gigs from "../../data/gigs.json";
import { getGigDateParts, getGigIso } from "../lib/gigs";
import { instagramPosts as posts } from "../lib/instagram";
import { Icon } from "../components/Icon";
import { SocialIcon } from "../components/SocialLinks";

export function InstagramGrid({ profileUrl }: { profileUrl: string }) {
  const [filter, setFilter] = useState("All");
  const reels = posts.filter(post => post.reel).length;
  const counts = { All: posts.length, Posts: posts.length - reels, Reels: reels };
  const grid = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Instagram measures each captioned post again when the viewport changes.
    // Keep the CSS fallback height if the frame doesn't send measurements.
    function resizePost(event: MessageEvent) {
      if (event.origin !== "https://www.instagram.com" || !event.source || !grid.current) return;
      const frame = Array.from(grid.current.querySelectorAll("iframe")).find(
        (iframe) => iframe.contentWindow === event.source,
      );
      if (!frame) return;

      let message;
      try {
        message = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
      } catch {
        return;
      }
      const height = message?.details?.height;
      if (message?.type === "MEASURE" && Number.isFinite(height) && height >= 200 && height <= 3000) {
        // A gig can link straight to a post. Earlier embeds finish loading at
        // different heights, so keep that post in place while it is at the top.
        const target = location.hash ? document.getElementById(location.hash.slice(1)) : null;
        const top = target?.getBoundingClientRect().top;
        frame.style.height = `${Math.ceil(height)}px`;
        if (target && top !== undefined && Math.abs(top) < 48) {
          const shift = target.getBoundingClientRect().top - top;
          if (shift) window.scrollBy({ top: shift, behavior: "instant" });
        }
      }
    }

    window.addEventListener("message", resizePost);
    return () => window.removeEventListener("message", resizePost);
  }, []);

  return (
    <>
      <div className="feed-toolbar">
        <div className="filters" role="group" aria-label="Instagram post type">
          {Object.entries(counts).map(([label, count]) => (
            <button type="button" key={label} aria-pressed={filter === label} onClick={() => setFilter(label)}>
              {label} <span>{count}</span>
            </button>
          ))}
        </div>
        <h2 id="instagram-feed-title">
          <a className="profile" href={profileUrl} target="_blank" rel="noreferrer">
            <SocialIcon name="instagram" /> @dystektofficial <Icon name="arrow-up-right" />
          </a>
        </h2>
      </div>
      <div ref={grid} className="instagram-post-grid">
        {posts.map((post, index) => {
          const gig = gigs.events.find(event => getGigIso(event) === post.gig);
          const kind = post.reel ? "reel" : "post";
          return (
            <article id={post.id} className="instagram-post" key={post.url}
              hidden={filter !== "All" && filter !== (post.reel ? "Reels" : "Posts")}>
              <iframe
                className="instagram-embed"
                src={`${post.url}embed/captioned/`}
                title={`Instagram ${kind} — ${post.title}`}
                loading={index === 0 ? "eager" : "lazy"}
                allow="encrypted-media"
              />
              <div className="post-caption">
                <h3>{post.title}</h3>
                {gig && (
                  <Link href={`/gigs/${post.gig}`}>
                    {gig.title} · {getGigDateParts(gig).label} <Icon name="arrow-right" />
                  </Link>
                )}
              </div>
              <a className="action" href={post.url} target="_blank" rel="noreferrer"
                aria-label={`View ${kind} on Instagram — ${post.title} (opens in a new tab)`}>
                View {kind} on Instagram <Icon name="arrow-up-right" />
              </a>
            </article>
          );
        })}
      </div>
    </>
  );
}
