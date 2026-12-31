import type { ReactNode } from "react";
import Link from "next/link";
import { Breadcrumbs } from "../components/Breadcrumbs";
import { Icon } from "../components/Icon";
import { SiteFooter } from "../components/SiteFooter";
import { SiteHeader } from "../components/SiteHeader";
import { getToday } from "../lib/gigs";
import { photoAlbums } from "../lib/photos";
import { videos } from "../lib/videos";
import { ArchiveContent, type Section } from "./ArchiveContent";
import styles from "./archive.module.css";

const photoCount = Object.values(photoAlbums).reduce((sum, album) => sum + album.photos.length, 0);

export function LiveArchive({ section, children }: { section: Section; children?: ReactNode }) {
  return (
    <div className="site-shell">
      <SiteHeader />
      <main>
        <Breadcrumbs items={[
          { name: "Dystekt", href: "/" },
          { name: section, href: "/" + section.toLowerCase() },
        ]} showNavigation={false} />
        <ArchiveContent section={section} buildDay={getToday()} photoCount={photoCount} videoCount={videos.length}>
          {children}
        </ArchiveContent>
        <div className={`wrap ${styles.links}`}>
          <Link className="action" href="/gigs#past">Past shows <Icon name="arrow-right" /></Link>
          <Link className="action" href="/instagram">More from the band <Icon name="arrow-right" /></Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
