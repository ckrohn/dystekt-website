import type { Metadata } from "next";
import { notFound } from "next/navigation";
import gigs from "../../../data/gigs.json";
import { Breadcrumbs } from "../../components/Breadcrumbs";
import { JsonLd } from "../../components/JsonLd";
import { SiteFooter } from "../../components/SiteFooter";
import { SiteHeader } from "../../components/SiteHeader";
import { getGigDateParts, getGigIso, getToday, getVenue, sortGigsByDate } from "../../lib/gigs";
import { getEventStructuredData } from "../../lib/structured-data";
import { BandLinks } from "../BandLinks";
import Link from "next/link";
import { Icon } from "../../components/Icon";
import { GigDetail } from "../GigDetail";

type EventPageProps = {
  params: Promise<{ iso: string }>;
};

export function generateStaticParams() {
  return gigs.events.map((gig) => ({ iso: getGigIso(gig) }));
}

export async function generateMetadata({ params }: EventPageProps): Promise<Metadata> {
  const { iso } = await params;
  const gig = gigs.events.find((event) => getGigIso(event) === iso);

  if (!gig) {
    return {};
  }

  const date = getGigDateParts(gig);
  const venue = getVenue(gig);
  const description = `${date.label}: Dystekt live at ${venue.name} in ${venue.city}.`;
  const socialImage = {
    url: gig.image,
    width: gig.imageWidth,
    height: gig.imageHeight,
    alt: `${gig.title} event flyer`,
  };

  return {
    title: gig.title,
    description,
    alternates: {
      canonical: `/gigs/${getGigIso(gig)}`,
    },
    openGraph: {
      title: `${gig.title} — Dystekt`,
      description,
      url: `/gigs/${getGigIso(gig)}`,
      images: [socialImage],
    },
    twitter: {
      card: "summary_large_image",
      title: `${gig.title} — Dystekt`,
      description,
      images: [gig.image],
    },
  };
}

export default async function EventPage({ params }: EventPageProps) {
  const { iso } = await params;
  const gig = gigs.events.find((event) => getGigIso(event) === iso);

  if (!gig) {
    notFound();
  }

  const events = sortGigsByDate(gigs.events);
  const index = events.findIndex((event) => getGigIso(event) === iso);
  const earlier = events[index - 1];
  const later = events[index + 1];

  return (
    <div className="site-shell">
      <SiteHeader />
      <main className="event">
        <JsonLd data={getEventStructuredData(gig)} />
        <Breadcrumbs
          items={[
            { name: "Dystekt", href: "/" },
            { name: "Gigs", href: "/gigs" },
            { name: gig.title, href: `/gigs/${iso}` },
          ]}
        />
        <div className="wrap">
          <GigDetail gig={gig} buildDay={getToday()} />
          {gig.info && (
            <section className="notes" aria-labelledby="event-info-title">
              <h2 id="event-info-title">About the show</h2>
              <div>
                {gig.info.map((section) => (
                  <section key={section.heading}>
                    <h3>{section.heading}</h3>
                    {section.paragraphs.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                    {"bands" in section && section.bands ? (
                      <BandLinks bands={section.bands} />
                    ) : null}
                  </section>
                ))}
              </div>
            </section>
          )}
          <nav className="adjacent" aria-label="More gigs">
            {earlier ? (
              <Link className="action" href={`/gigs/${getGigIso(earlier)}`} title={earlier.title}>
                <Icon name="arrow-left" />Earlier show
              </Link>
            ) : <span />}
            <Link className="action" href="/gigs">All gigs</Link>
            {later ? (
              <Link className="action" href={`/gigs/${getGigIso(later)}`} title={later.title}>
                Later show<Icon name="arrow-right" />
              </Link>
            ) : <span />}
          </nav>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
