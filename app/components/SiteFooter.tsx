import Link from "next/link";
import { SocialLinks } from "./SocialLinks";

export function SiteFooter() {
  return (
    <footer>
      <div className="wrap">
        <Link className="brand" href="/" aria-label="Dystekt home">
          <img className="logo" src="/media/dystekt-logo.svg" alt="" width="2048" height="1365" />
        </Link>
        <div className="footer-copy">
          <p>Melodic death metal <span>·</span> Cologne, Germany</p>
          <div>
            © {new Date().getFullYear()} Dystekt
            <Link href="/contact">Contact</Link>
            <Link href="/imprint">Imprint</Link>
          </div>
        </div>
        <SocialLinks />
      </div>
    </footer>
  );
}
