import type { Metadata } from "next";
import { PageHeader } from "../components/PageHeader";
import { Breadcrumbs } from "../components/Breadcrumbs";
import { SiteFooter } from "../components/SiteFooter";
import { SiteHeader } from "../components/SiteHeader";
import { VideoGallery } from "./VideoGallery";

export const metadata: Metadata = {
  title: "Videos",
  description: "Watch Dystekt live. Videos from our gigs.",
  alternates: { canonical: "/videos" },
};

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
