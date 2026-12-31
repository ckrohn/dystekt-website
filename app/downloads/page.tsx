import { pageMetadata } from "../lib/metadata";
import { DownloadLink } from "../components/DownloadLink";
import { fileSize } from "../lib/files";
import downloads from "../../data/downloads.json";
import { Icon } from "../components/Icon";
import { BandPhoto } from "../components/BandPhoto";
import { PageHeader } from "../components/PageHeader";
import { Breadcrumbs } from "../components/Breadcrumbs";
import { SiteFooter } from "../components/SiteFooter";
import { SiteHeader } from "../components/SiteHeader";

export const metadata = pageMetadata({
  path: "/downloads",
  title: "Press Kit & Technical Rider — Dystekt",
  description: "Download Dystekt’s press kit with band photos and promotional material, or get the technical rider and stage plot for live shows.",
});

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
              {item.id === "press-kit" ? (
                <BandPhoto sizes="(max-width: 760px) 90vw, min(43vw, 684px)" />
              ) : item.preview && (
                <a className="preview diagram" href={item.file} target="_blank" rel="noreferrer"
                  aria-label={`Open ${item.name} in a new tab`}>
                  <img src={item.preview} alt="Dystekt stage plot from the technical rider" />
                  <span className="zoom-icon"><Icon name="arrow-up-right" /></span>
                </a>
              )}
              <div>
                <h2>{item.name}</h2>
                <p>{item.description}</p>
              </div>
              <div className="file-actions">
                <DownloadLink item={item} className="button outline" />
                <span className="format">{item.format} &nbsp; · &nbsp; {fileSize(item.file)}</span>
              </div>
            </article>
          ))}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
