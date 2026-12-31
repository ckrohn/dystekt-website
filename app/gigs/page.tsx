import type { Metadata } from "next";
import { getToday } from "../lib/gigs";
import { Breadcrumbs } from "../components/Breadcrumbs";
import { SiteFooter } from "../components/SiteFooter";
import { SiteHeader } from "../components/SiteHeader";
import { GigLists } from "./GigLists";

export const metadata: Metadata = {
  title: "Gigs",
  description: "Upcoming Dystekt live dates and show details.",
  alternates: {
    canonical: "/gigs",
  },
};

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
