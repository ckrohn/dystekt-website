import { pageMetadata } from "../lib/metadata";
import { getToday } from "../lib/gigs";
import { Breadcrumbs } from "../components/Breadcrumbs";
import { SiteFooter } from "../components/SiteFooter";
import { SiteHeader } from "../components/SiteHeader";
import { GigLists } from "./GigLists";

export const metadata = pageMetadata({
  path: "/gigs",
  title: "Live Dates & Past Shows — Dystekt",
  description: "Find Dystekt gigs, stage times, venues and ticket links. Browse past shows for line-ups, original flyers and live recordings.",
});

export default function GigsPage() {
  return (
    <div className="site-shell">
      <SiteHeader />
      <main className="gigs">
        <Breadcrumbs items={[{ name: "Dystekt", href: "/" }, { name: "Gigs", href: "/gigs" }]} showNavigation={false} />
        <GigLists buildDay={getToday()} />
      </main>
      <SiteFooter />
    </div>
  );
}
