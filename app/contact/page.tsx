import type { Metadata } from "next";
import downloads from "../../data/downloads.json";
import { DownloadLink } from "../components/DownloadLink";
import { EmailAddress } from "./EmailAddress";
import { PageHeader } from "../components/PageHeader";
import { Breadcrumbs } from "../components/Breadcrumbs";
import { SiteFooter } from "../components/SiteFooter";
import { SiteHeader } from "../components/SiteHeader";

export const metadata: Metadata = {
  title: "Contact & Booking",
  description:
    "Contact Dystekt for concert bookings, press enquiries and production information.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: "Contact & Booking - Dystekt",
    description:
      "Book Dystekt for concerts, festivals and support shows, or contact the band for press enquiries.",
    url: "/contact",
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact & Booking - Dystekt",
    description:
      "Book Dystekt for concerts, festivals and support shows, or contact the band for press enquiries.",
  },
};

const email = "contact@dystekt.band";

export default function ContactPage() {
  return (
    <div className="site-shell">
      <SiteHeader />
      <main className="contact">
        <Breadcrumbs items={[{ name: "Dystekt", href: "/" }, { name: "Contact", href: "/contact" }]} showNavigation={false} />
        <PageHeader title="Contact"
          intro="Book Dystekt, a melodic death metal band from Cologne, Germany, for concerts, festivals and support shows." />
        <section className="wrap reach" aria-label="Band location and email">
          <h2>Cologne, Germany</h2>
          <EmailAddress email={email} />
        </section>

        <section className="contact-list wrap" aria-label="Contact information">
          <article className="contact-card">
            <h2>Book Dystekt</h2>
            <p>
              For concert, festival and support-slot enquiries, send us the
              date, location, venue and any available production details.
            </p>
            <a className="button" href={`mailto:${email}?subject=Booking%20enquiry`}>
              Booking enquiry <span aria-hidden="true">&rarr;</span>
            </a>
          </article>

          <article className="contact-card">
            <h2>Press enquiries</h2>
            <p>
              Contact us for interviews, reviews, promotional material or
              other media requests.
            </p>
            <a className="button" href={`mailto:${email}?subject=Press%20enquiry`}>
              Press enquiry <span aria-hidden="true">&rarr;</span>
            </a>
          </article>
        </section>

        <div className="wrap contact-files">
          {downloads.items.map((item) => <DownloadLink key={item.file} item={item} />)}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
