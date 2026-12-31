import { pageMetadata } from "../lib/metadata";
import { PageHeader } from "../components/PageHeader";
import { Breadcrumbs } from "../components/Breadcrumbs";
import { SiteFooter } from "../components/SiteFooter";
import { SiteHeader } from "../components/SiteHeader";
import { VideoGallery } from "./VideoGallery";

export const metadata = pageMetadata({
  path: "/videos",
  title: "Live Videos — Dystekt",
  description: "Watch Dystekt perform at Cologne Cataclysm and Gift & Galle am Rhein. Find the original line-ups and flyers for each show.",
});

export default function VideosPage() {
  return (
    <div className="site-shell">
      <SiteHeader />
      <main className="videos">
        <Breadcrumbs items={[{ name: "Dystekt", href: "/" }, { name: "Videos", href: "/videos" }]} showNavigation={false} />
        <PageHeader title="Videos" intro="From the stage. Watch our live gigs." />
        <VideoGallery />
      </main>
      <SiteFooter />
    </div>
  );
}
