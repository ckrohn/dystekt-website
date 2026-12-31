import { LiveArchive } from "../archive/LiveArchive";
import { pageMetadata } from "../lib/metadata";

export const metadata = pageMetadata({
  path: "/posters",
  title: "Concert Posters & Past Shows — Dystekt",
  description: "Explore original flyers from Dystekt’s past shows. Open each poster at full size or revisit the venue, date and line-up.",
});

export default function PostersPage() {
  return <LiveArchive section="Posters" />;
}
