"use client";

import { useState } from "react";
import Link from "next/link";
import gigs from "../../data/gigs.json";
import { getGigDateParts, getGigIso } from "../lib/gigs";
import { photoAlbums } from "../lib/photos";
import { instagramPosts as posts } from "../lib/instagram";
import { Icon } from "../components/Icon";
import { SocialIcon } from "../components/SocialLinks";

export function InstagramGrid({ profileUrl }: { profileUrl: string }) {
  const [filter, setFilter] = useState("All");
  const reels = posts.filter(post => post.reel).length;
  const counts = { All: posts.length, Posts: posts.length - reels, Reels: reels };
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
      <div className="instagram-post-grid">
        {posts.map((post, index) => {
          const gig = gigs.events.find(event => getGigIso(event) === post.gig);
          const kind = post.reel ? "reel" : "post";
          const cover = post.cover || "dystekt-logo.svg";
          const live = cover.startsWith("live/");
          const credit = live && photoAlbums[cover.split("/")[1]]?.credit;
          const type = cover.endsWith(".svg") ? "logo" : live || cover.startsWith("dystekt-") ? "photo" : "poster";
          return (
            <article id={post.id} className="instagram-post" key={post.url}
              hidden={filter !== "All" && filter !== (post.reel ? "Reels" : "Posts")}>
              <a className={`post-cover ${type}`} href={post.url} target="_blank" rel="noreferrer"
                aria-label={`View ${kind} on Instagram — ${post.title}`}>
                <img src={`/media/${cover}`} alt="" loading={index === 0 ? "eager" : "lazy"} />
                <span><Icon name={post.reel ? "play" : "arrow-up-right"} /> {kind}</span>
                {credit && <small>@{credit}</small>}
              </a>
              <div className="post-caption">
                <h3><a href={post.url} target="_blank" rel="noreferrer">{post.title}</a></h3>
                {gig && (
                  <Link href={`/gigs/${post.gig}`}>
                    {gig.title} · {getGigDateParts(gig).label} <Icon name="arrow-right" />
                  </Link>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
