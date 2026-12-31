import { pageMetadata } from "../lib/metadata";
import { Icon } from "../components/Icon";
import { PageHeader } from "../components/PageHeader";
import { Breadcrumbs } from "../components/Breadcrumbs";
import { SiteFooter } from "../components/SiteFooter";
import { SiteHeader } from "../components/SiteHeader";
import { InstagramGrid } from "./InstagramGrid";

const instagramUrl = "https://www.instagram.com/dystektofficial/";

export const metadata = pageMetadata({
  path: "/instagram",
  title: "Instagram Posts & Reels — Dystekt",
  description: "See Dystekt’s live photos, concert announcements and reels from Cologne and Dortmund, including Demonology at Valhalla and Cologne Cataclysm.",
});

export default function InstagramPage() {
  return (
    <div className="site-shell">
      <SiteHeader />
      <main className="instagram">
        <Breadcrumbs items={[{ name: "Dystekt", href: "/" }, { name: "Posts", href: "/instagram" }]} showNavigation={false} />
        <PageHeader title="Posts" intro="Live photos, show announcements and reels from Dystekt on Instagram." />
        <section className="feed wrap" aria-labelledby="instagram-feed-title">
          <InstagramGrid profileUrl={instagramUrl} />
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
