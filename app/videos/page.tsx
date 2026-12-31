import { pageMetadata } from "../lib/metadata";
import { LiveArchive } from "../archive/LiveArchive";
import { VideoGallery } from "./VideoGallery";

export const metadata = pageMetadata({
  path: "/videos",
  title: "Live Videos — Dystekt",
  description: "Watch Dystekt perform at Cologne Cataclysm and Gift & Galle am Rhein. Find the original line-ups and flyers for each show.",
});

export default function VideosPage() {
  return (
    <LiveArchive section="Videos">
      <VideoGallery />
    </LiveArchive>
  );
}
