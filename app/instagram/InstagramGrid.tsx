"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "../components/Icon";
import { SocialIcon } from "../components/SocialLinks";

export function InstagramGrid({ posts, profileUrl }: { posts: string[]; profileUrl: string }) {
  const [filter, setFilter] = useState("All");
  const reels = posts.filter(post => post.includes("/reel/")).length;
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
        frame.style.height = `${Math.ceil(height)}px`;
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
        {posts.map((post, index) => (
          <article className="instagram-post" key={post}
            hidden={filter !== "All" && filter !== (post.includes("/reel/") ? "Reels" : "Posts")}>
            <iframe
              className="instagram-embed"
              src={post}
              title={`Dystekt Instagram post ${index + 1}`}
              loading={index === 0 ? "eager" : "lazy"}
              allow="encrypted-media"
            />
            <a className="action" href={post.replace("embed/captioned/", "")}
              target="_blank" rel="noreferrer" aria-label={`Open Instagram post ${index + 1} in a new tab`}>
              View {post.includes("/reel/") ? "reel" : "post"} on Instagram <Icon name="arrow-up-right" />
            </a>
          </article>
        ))}
      </div>
    </>
  );
}
