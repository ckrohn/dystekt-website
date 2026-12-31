import type { Metadata } from "next";
import { Icon } from "../components/Icon";
import { PageHeader } from "../components/PageHeader";
import { Breadcrumbs } from "../components/Breadcrumbs";
import { SiteFooter } from "../components/SiteFooter";
import { SiteHeader } from "../components/SiteHeader";
import { InstagramGrid } from "./InstagramGrid";

const instagramUrl = "https://www.instagram.com/dystektofficial/";
const posts = [
  "https://www.instagram.com/p/DhQGk8alQss/embed/captioned/",
  "https://www.instagram.com/reel/DhFrW2JPRDL/embed/captioned/",
  "https://www.instagram.com/p/Dfp3uOzviot/embed/captioned/",
  "https://www.instagram.com/p/De4JL2ENBMu/embed/captioned/",
  "https://www.instagram.com/reel/DeSFrtUI5iS/embed/captioned/",
  "https://www.instagram.com/p/DeH9NkIxbas/embed/captioned/",
  "https://www.instagram.com/p/DeEi0siDtVO/embed/captioned/",
  "https://www.instagram.com/p/DeEdpgcjTHr/embed/captioned/",
  "https://www.instagram.com/reel/DeDC1auKgEb/embed/captioned/",
  "https://www.instagram.com/p/DeBpqHjunAU/embed/captioned/",
  "https://www.instagram.com/p/DdzeMXURUfB/embed/captioned/",
  "https://www.instagram.com/reel/DdcO3yrj_H_/embed/captioned/",
  "https://www.instagram.com/p/DdOYBLVjSrL/embed/captioned/",
  "https://www.instagram.com/reel/DdBn0O5k4ua/embed/captioned/",
  "https://www.instagram.com/p/DcyzjMbiH1f/embed/captioned/",
  "https://www.instagram.com/reel/Dcv7Z_uG2n-/embed/captioned/",
  "https://www.instagram.com/reel/DcQ-WewlQje/embed/captioned/",
  "https://www.instagram.com/reel/Db-323uiEQE/embed/captioned/",
  "https://www.instagram.com/p/DbqXjGvNzEb/embed/captioned/",
];

export const metadata: Metadata = {
  title: "Posts",
  description: "The latest posts from Dystekt on Instagram.",
  alternates: { canonical: "/instagram" },
};

export default function InstagramPage() {
  return (
    <div className="site-shell">
      <SiteHeader />
      <main className="instagram">
        <Breadcrumbs items={[{ name: "Dystekt", href: "/" }, { name: "Posts", href: "/instagram" }]} showNavigation={false} />
        <PageHeader title="Posts" intro="Posts, reels and moments from the band." />
        <section className="feed wrap" aria-labelledby="instagram-feed-title">
          <div className="profile">
            <img src="/favicon.png" alt="" width={192} height={192} />
            <h2 id="instagram-feed-title">
              <a href={instagramUrl} target="_blank" rel="noreferrer">@dystektofficial</a>
            </h2>
          </div>
          <InstagramGrid>
            {posts.map((post, index) => (
              <article className="instagram-post" key={post}>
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
          </InstagramGrid>
          <p>
            <a className="action" href={instagramUrl} target="_blank" rel="noreferrer">
              View all posts on Instagram <Icon name="arrow-up-right" />
            </a>
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
