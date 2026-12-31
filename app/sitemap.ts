import type { MetadataRoute } from "next";
import gigs from "../data/gigs.json";
import { members } from "../data/lineup.json";
import { getGigIso } from "./lib/gigs";
import { siteUrl } from "./lib/metadata";
import { photoAlbums, photoPath } from "./lib/photos";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/gigs", "/music", "/instagram", "/videos", "/posters", "/downloads", "/contact"];

  return [
    {
      url: siteUrl,
      images: [
        `${siteUrl}/media/dystekt-band-1920.webp`,
        ...members.map(member => `${siteUrl}/media/${member.photo}.webp`),
      ],
    },
    ...pages.map((path) => ({ url: `${siteUrl}${path}` })),
    {
      url: `${siteUrl}/photos`,
      images: Object.entries(photoAlbums).flatMap(([date, album]) =>
        album.photos.map(photo => siteUrl + photoPath(date, photo))),
    },
    ...gigs.events.map((gig) => ({
      url: `${siteUrl}/gigs/${getGigIso(gig)}`,
      images: [`${siteUrl}${gig.image}`],
    })),
  ];
}
