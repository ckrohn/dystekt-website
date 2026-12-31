import type { Metadata } from "next";
import { DownloadLink } from "../components/DownloadLink";
import { fileSize } from "../lib/files";
import downloads from "../../data/downloads.json";
import { Icon } from "../components/Icon";
import { PageHeader } from "../components/PageHeader";
import { Breadcrumbs } from "../components/Breadcrumbs";
import { SiteFooter } from "../components/SiteFooter";
import { SiteHeader } from "../components/SiteHeader";

export const metadata: Metadata = {
  title: "Downloads",
  description: "Download the Dystekt press kit and technical rider.",
  alternates: {
    canonical: "/downloads",
  },
};

export default function DownloadsPage() {
  return (
    <div className="site-shell">
      <SiteHeader />
      <main className="downloads">
        <Breadcrumbs items={[{ name: "Dystekt", href: "/" }, { name: "Downloads", href: "/downloads" }]} showNavigation={false} />
        <PageHeader title={downloads.title} intro={downloads.intro} />
        <section className="resources wrap" aria-label="Available downloads">
          {downloads.items.map((item) => (
            <article key={item.file}>
              <div className="file-icon"><Icon name={item.file.endsWith(".zip") ? "file-archive" : "file-text"} /></div>
              <div>
                <h2>{item.name}</h2>
                <p>{item.description}</p>
                <span className="format">{item.format} &nbsp; · &nbsp; {fileSize(item.file)}</span>
              </div>
              <DownloadLink item={item} className="button outline" />
            </article>
          ))}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
