import type { MetadataRoute } from "next";
import gigs from "../data/gigs.json";
import { members } from "../data/lineup.json";
import { getGigIso } from "./lib/gigs";
import { siteUrl } from "./lib/metadata";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/gigs", "/music", "/instagram", "/videos", "/downloads", "/contact"];

  return [
    {
      url: siteUrl,
      images: [
        `${siteUrl}/media/dystekt-band-1920.webp`,
        ...members.map(member => `${siteUrl}/media/${member.photo}.webp`),
      ],
    },
    ...pages.map((path) => ({ url: `${siteUrl}${path}` })),
    ...gigs.events.map((gig) => ({
      url: `${siteUrl}/gigs/${getGigIso(gig)}`,
      images: [`${siteUrl}${gig.image}`],
    })),
  ];
}
