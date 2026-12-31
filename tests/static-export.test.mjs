import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const output = new URL("../out/", import.meta.url);

async function html(route = "") {
  return readFile(new URL(route ? `${route}.html` : "index.html", output), "utf8");
}

function jsonLd(htmlContent) {
  return [...htmlContent.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map((match) => JSON.parse(match[1]));
}

function internalPageLinks(htmlContent) {
  return [...htmlContent.matchAll(/href="(\/(?!_next\/|media\/)[^"?#]*)"/g)]
    .map((match) => match[1]);
}

test("exports every public page as static HTML", async () => {
  const [home, gigsHtml, musicHtml, instagramHtml, downloadsHtml, contactHtml, imprint, gigsConfig, musicConfig, downloadsConfig] = await Promise.all([
    html(),
    html("gigs"),
    html("music"),
    html("instagram"),
    html("downloads"),
    html("contact"),
    html("imprint"),
    readFile(new URL("../data/gigs.json", import.meta.url), "utf8").then(JSON.parse),
    readFile(new URL("../data/music.json", import.meta.url), "utf8").then(JSON.parse),
    readFile(new URL("../data/downloads.json", import.meta.url), "utf8").then(JSON.parse),
  ]);

  assert.match(home, /five-piece melodic death metal band founded in July/);
  assert.match(home, /Stay up to date\./);
  assert.match(home, /social-icon/);
  assert.match(home, /rel="canonical" href="https:\/\/dystekt\.band"/);
  assert.match(home, /dystekt-social-preview\.jpg/);
  const bandData = jsonLd(home).find((entry) => entry["@type"] === "MusicGroup" && entry.name === "Dystekt");
  assert.equal(bandData.email, "mailto:contact@dystekt.band");
  assert.deepEqual(bandData.contactPoint, {
    "@type": "ContactPoint",
    email: "contact@dystekt.band",
    contactType: "booking and press enquiries",
    areaServed: "Worldwide",
    availableLanguage: ["English", "German"],
  });
  assert.ok(jsonLd(home).some((entry) => entry["@type"] === "WebSite" && entry.name === "Dystekt"));
  assert.match(gigsHtml, /Past shows/);
  assert.match(instagramHtml, /instagram\.com\/p\/De4JL2ENBMu\/embed\/captioned/);
  assert.match(instagramHtml, /instagram\.com\/reel\/DeSFrtUI5iS\/embed\/captioned/);
  assert.match(instagramHtml, /instagram\.com\/p\/DeH9NkIxbas\/embed\/captioned/);
  assert.doesNotMatch(instagramHtml, /DeASgHbiH7W/);
  assert.doesNotMatch(instagramHtml, /DfXNiYgsX4v/);
  assert.match(instagramHtml, /instagram\.com\/p\/DdzeMXURUfB\/embed\/captioned/);
  assert.match(instagramHtml, /instagram\.com\/p\/DdOYBLVjSrL\/embed\/captioned/);
  for (const platform of ["Instagram", "Bandcamp", "Linktree", "YouTube"]) {
    assert.ok(home.includes(platform));
  }
  for (const [page, label] of [
    [gigsHtml, "Gigs"],
    [musicHtml, "Music"],
    [instagramHtml, "Posts"],
    [downloadsHtml, "Downloads"],
    [contactHtml, "Contact"],
    [imprint, "Imprint"],
  ]) {
    const breadcrumb = jsonLd(page).find((entry) => entry["@type"] === "BreadcrumbList");
    assert.deepEqual(
      breadcrumb.itemListElement.map((item) => item.name),
      ["Dystekt", label],
    );
    assert.ok(!page.includes('aria-label="Breadcrumb"'));
  }
  for (const gig of gigsConfig.events) {
    const iso = gig.startDate.slice(0, 10);
    const venue = gigsConfig.venues.find((entry) => entry.id === gig.venueId);
    assert.ok(venue);
    assert.ok(gigsHtml.includes(gig.title));
    assert.ok(gigsHtml.includes(gig.image));
    assert.ok(gigsHtml.includes(`/gigs/${iso}`));

    const eventHtml = await html(`gigs/${iso}`);
    const eventData = jsonLd(eventHtml).find((entry) => entry["@type"] === "Event");
    const breadcrumbData = jsonLd(eventHtml).find((entry) => entry["@type"] === "BreadcrumbList");
    assert.deepEqual(
      breadcrumbData.itemListElement.map((item) => item.name),
      ["Dystekt", "Gigs", gig.title],
    );
    assert.ok(eventHtml.includes('aria-label="Breadcrumb"'));
    assert.equal(eventData.name, gig.title);
    assert.equal(eventData.startDate, gig.startDate);
    assert.equal(eventData.endDate, gig.endDate ?? undefined);
    assert.equal(eventData.offers.price, gig.earlyBirdPrice ?? gig.presalePrice ?? gig.doorPrice);
    assert.equal(eventData.offers.name, gig.ticketType);
    if (gig.earlyBirdPrice != null) {
      for (const page of [gigsHtml, eventHtml]) {
        assert.ok(page.includes(`${gig.earlyBirdPrice} € early bird · ${gig.presalePrice} € advance`));
      }
    }
    assert.equal(eventData.offers.priceCurrency, "EUR");
    assert.ok(!("validFrom" in eventData.offers));
    assert.equal(eventData.offers.url, gig.ticket ?? `https://dystekt.band/gigs/${iso}`);
    assert.equal(eventData.sameAs, gig.website ?? undefined);
    if (gig.website) assert.ok(gigsHtml.includes(gig.website));
    assert.equal(eventData.organizer?.name, gig.organizer ?? undefined);
    assert.equal(eventData.location.name, venue.name);
    assert.equal(eventData.location.address.addressCountry, venue.country);
    assert.deepEqual(eventData.performer.map((band) => band.name), gig.bands.map((band) => band.name));
    assert.equal(
      eventData.performer.find((band) => band.name.toLowerCase() === "dystekt").email,
      "mailto:contact@dystekt.band",
    );
    for (const band of gig.bands) {
      assert.ok(gigsHtml.includes(band.name));
      if (band.instagram) assert.ok(gigsHtml.includes(`href="${band.instagram}"`));
      const performer = eventData.performer.find((entry) => entry.name === band.name);
      assert.equal(performer.sameAs, band.instagram ?? undefined);
      if (!band.instagram) {
        assert.ok(eventHtml.includes(`<span>${band.name}</span>`));
      }
    }
    assert.ok(eventHtml.includes(`<meta name="twitter:title" content="${gig.title} — Dystekt"`));
    assert.ok(eventHtml.includes(`<meta name="twitter:image" content="https://dystekt.band${gig.image}"`));
    assert.ok(eventHtml.includes(`class="flyer-lightbox"`));
    assert.ok(eventHtml.includes(`${gig.image.replace(".webp", "-320.webp")} 320w`));
    assert.ok(eventHtml.includes(`${gig.image.replace(".webp", "-1000.webp")} 1000w`));
    assert.ok(!eventHtml.includes("View flyer"));
    if (gig.info) {
      assert.ok(eventHtml.includes("About the show"));
      for (const section of gig.info) {
        assert.ok(eventHtml.includes(section.heading));
      }
    }
  }
  for (const track of musicConfig.tracks) {
    assert.ok(musicHtml.includes(track.name));
    assert.ok(musicHtml.includes(track.file));
  }
  for (const download of downloadsConfig.items) {
    assert.ok(downloadsHtml.includes(download.name));
    assert.ok(downloadsHtml.includes(download.file));
  }
  assert.match(contactHtml, /Contact Dystekt for concert bookings/);
  assert.match(contactHtml, /mailto:contact@dystekt\.band\?subject=Booking%20enquiry/);
  assert.match(contactHtml, /mailto:contact@dystekt\.band\?subject=Press%20enquiry/);
  assert.match(contactHtml, /Dystekt_Presskit\.zip/);
  assert.match(contactHtml, /Dystekt_Tech_Rider\.pdf/);
  assert.match(contactHtml, /rel="canonical" href="https:\/\/dystekt\.band\/contact"/);
  assert.match(contactHtml, /property="og:title" content="Contact &amp; Booking - Dystekt"/);
  assert.match(contactHtml, /property="og:url" content="https:\/\/dystekt\.band\/contact"/);
  assert.match(contactHtml, /name="twitter:title" content="Contact &amp; Booking - Dystekt"/);
  assert.match(contactHtml, /melodic death metal band from Cologne, Germany/);
  assert.match(imprint, /Christopher Krohn/);
  assert.match(imprint, /contact@dystekt\.band/);
  assert.match(imprint, /Herler Str\. 61/);
  assert.match(imprint, /<meta name="robots" content="noindex, follow"/);
});

test("shows the Shadow weekend pass and keeps Saturday separate from Dystekt's Friday show", async () => {
  const event = await html("gigs/2027-03-12");
  const listing = await html("gigs");
  const data = jsonLd(event).find((entry) => entry["@type"] === "Event");
  assert.deepEqual(data.performer.map((band) => band.name), [
    "Acrid Death", "Denomination", "DYSTEKT", "Luzidity",
  ]);
  for (const page of [listing, event]) {
    assert.ok(page.includes("Friedrich-Ebert-Platz 5, 51373 Leverkusen-Wiesdorf"));
    assert.ok(page.includes("<dt>Two-day pass</dt>"));
    assert.ok(page.includes("35 € advance · 40 € door"));
    for (const handle of ["acrid.death/", "denominationmetal/", "dystektofficial", "luzidity_metal/"]) {
      assert.ok(page.includes(`href="https://www.instagram.com/${handle}"`));
    }
  }
  assert.doesNotMatch(event, /facebook\.com/);
  const saturday = event.match(/<h3>Saturday, 13 March<\/h3>(.*?)<\/section>/s)?.[1];
  for (const handle of ["__bfi__official", "human_waste_official", "hereditarymetal", "cock_pit_memegore"]) {
    assert.ok(saturday?.includes(`href="https://www.instagram.com/${handle}/"`));
  }
});

test("copies deployable media and GitHub Pages files", async () => {
  await Promise.all([
    access(new URL("media/dystekt-band.jpg", output)),
    access(new URL("media/dystekt-band.webp", output)),
    access(new URL("media/dystekt-band-640.webp", output)),
    access(new URL("media/dystekt-band-2560.webp", output)),
    access(new URL("media/dystekt-band-3840.webp", output)),
    access(new URL("media/dystekt-social-preview.jpg", output)),
    access(new URL("media/dystekt-logo.svg", output)),
    access(new URL("media/dystekt-sneak-peek.flac", output)),
    access(new URL("media/Dystekt_Presskit.zip", output)),
    access(new URL("media/Dystekt_Tech_Rider.pdf", output)),
    access(new URL("media/cologne-cataclysm-2026.jpg", output)),
    access(new URL("media/cologne-cataclysm-2026.webp", output)),
    access(new URL("media/cologne-cataclysm-2026-320.webp", output)),
    access(new URL("media/cologne-cataclysm-2026-1000.webp", output)),
    access(new URL("media/gift-und-galle-2026.jpg", output)),
    access(new URL("media/gift-und-galle-2026.webp", output)),
    access(new URL("media/demonology-2026.jpg", output)),
    access(new URL("media/demonology-2026.webp", output)),
    access(new URL("media/demonology-2026-320.webp", output)),
    access(new URL("media/demonology-2026-1000.webp", output)),
    access(new URL("sitemap.xml", output)),
    access(new URL("robots.txt", output)),
    access(new URL("CNAME", output)),
    access(new URL(".nojekyll", output)),
  ]);

  assert.equal((await readFile(new URL("CNAME", output), "utf8")).trim(), "dystekt.band");
  assert.equal(
    (await readFile(new URL("../CNAME", import.meta.url), "utf8")).trim(),
    "dystekt.band",
  );
  assert.equal(
    (await readFile(new URL("../public/CNAME", import.meta.url), "utf8")).trim(),
    "dystekt.band",
  );

  const sitemap = await readFile(new URL("sitemap.xml", output), "utf8");
  assert.match(sitemap, /https:\/\/dystekt\.band\/gigs\/2026-09-12</);
  assert.match(sitemap, /https:\/\/dystekt\.band\/contact</);
  assert.doesNotMatch(sitemap, /\/imprint\//);

  const robots = await readFile(new URL("robots.txt", output), "utf8");
  assert.match(robots, /Allow: \//);
  assert.match(robots, /Sitemap: https:\/\/dystekt\.band\/sitemap\.xml/);
});

test("exports a helpful 404 page that returns visitors home after five seconds", async () => {
  const notFound = await readFile(new URL("404.html", output), "utf8");

  assert.match(notFound, /Page not found\./);
  assert.match(notFound, /id="redirect-countdown">5</);
  assert.match(notFound, /window\.location\.replace\("\/"\)/);
  assert.match(notFound, /5000/);
  assert.match(notFound, /href="\/">Go home now</);
});

test("links directly to canonical pages without relying on redirects", async () => {
  const pages = [
    "",
    "gigs",
    "music",
    "instagram",
    "downloads",
    "contact",
    "imprint",
    ...JSON.parse(await readFile(new URL("../data/gigs.json", import.meta.url), "utf8"))
      .events.map((gig) => `gigs/${gig.startDate.slice(0, 10)}`),
  ];

  for (const page of pages) {
    const links = internalPageLinks(await html(page));
    assert.ok(
      links.every((href) => href === "/" || !href.endsWith("/")),
      `${page || "home"} contains a non-canonical internal page link: ${links.join(", ")}`,
    );
  }
});

test("uses only the dependencies needed for this static site", async () => {
  const packageJson = JSON.parse(
    await readFile(new URL("../package.json", import.meta.url), "utf8"),
  );
  assert.deepEqual(Object.keys(packageJson.dependencies).sort(), [
    "next",
    "react",
    "react-dom",
  ]);
});


test("exports live video cards linking to YouTube in a new tab", async () => {
  const videos = JSON.parse(await readFile(new URL("../data/videos.json", import.meta.url), "utf8"));
  const overview = await html("videos");
  const sitemap = await readFile(new URL("sitemap.xml", output), "utf8");
  assert.match(overview, /href="\/instagram">Posts<\/a>/);
  assert.match(overview, /https:\/\/i\.ytimg\.com\/vi\/FHd36It0bSE\/hqdefault\.jpg/);
  assert.match(overview, /https:\/\/i\.ytimg\.com\/vi\/CBh8JhtBhFE\/hqdefault\.jpg/);
  for (const video of videos) {
    assert.ok(video.name);
    assert.match(video.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(new URL(video.url).protocol, "https:");
    assert.ok(overview.includes(video.url));
    assert.ok(overview.includes(video.date.split("-").reverse().join(".")));
    assert.ok(overview.includes(`href="${video.url}" target="_blank" rel="noopener noreferrer"`));
    assert.doesNotMatch(overview, /<dialog/);
    assert.match(overview, /Watch on YouTube/);
    assert.ok(sitemap.includes("/videos<"));
  }
});

test("keeps page titles separate from photos, profile links and show navigation", async () => {
  for (const route of ["gigs", "videos", "instagram", "downloads", "contact", "imprint"]) {
    const page = await html(route);
    const mast = page.match(/<header class="mast">[\s\S]*?<\/header>/)?.[0];
    assert.ok(mast?.includes("<h1>"), route);
    assert.doesNotMatch(mast, /<img|<a |<button/, route);
  }
});

test("renders captioned Instagram teasers without a load button, with matching fallback links", async () => {
  const page = await html("instagram");
  assert.match(page, /class="profile" href="https:\/\/www\.instagram\.com\/dystektofficial\/"[^>]*>[\s\S]*?@dystektofficial/);
  assert.match(page, /role="group" aria-label="Instagram post type"/);
  assert.match(page, /aria-pressed="true">All/);
  assert.match(page, /aria-pressed="false">Reels/);
  const entries = [...page.matchAll(/<article class="instagram-post">([\s\S]*?)<\/article>/g)];
  assert.ok(entries.length >= 19);
  const shortcodes = new Set();
  for (const [index, [, entry]] of entries.entries()) {
    const url = entry.match(/<iframe [^>]*src="(https:\/\/www\.instagram\.com\/(?:p|reel)\/[\w-]+\/)embed\/captioned\/"/)?.[1];
    assert.ok(url, `Missing teaser ${index + 1}`);
    assert.ok(entry.includes(`href="${url}"`));
    assert.ok(entry.includes(`loading="${index === 0 ? "eager" : "lazy"}"`));
    shortcodes.add(new URL(url).pathname.split("/")[2]);
  }
  assert.equal(shortcodes.size, entries.length);
  for (const id of ["DhQGk8alQss", "DhFrW2JPRDL", "DdcO3yrj_H_", "DcQ-WewlQje", "Db-323uiEQE"]) {
    assert.ok(shortcodes.has(id), `Missing Instagram teaser ${id}`);
  }
});

test("exports the live line-up with responsive portraits and separate member profiles", async () => {
  const home = await html();
  const lineup = home.match(/<section id="line-up"[^>]*>([\s\S]*?)<\/section>/)?.[1];
  assert.ok(lineup);
  assert.match(lineup, /<b>Bass<\/b> TBA/);
  assert.ok(home.indexOf('id="intro-title"') < home.indexOf('id="line-up"'));
  assert.ok(home.indexOf('id="line-up"') < home.indexOf('id="connect-title"'));
  const portraits = [...lineup.matchAll(/<li>([\s\S]*?)<\/li>/g)];
  const expected = [
    ["Thomas", "Vocals", "ulebambule"],
    ["Chris", "Guitar", "christekt"],
    ["Felix", "Guitar", null],
    ["Dominik", "Drums", "druminik_dystekt"],
  ];
  assert.equal(portraits.length, expected.length);
  for (const [i, [, portrait]] of portraits.entries()) {
    const [name, role, handle] = expected[i];
    assert.ok(portrait.includes(`>${name}</span>`));
    assert.ok(portrait.includes(`>${role}</span>`));
    assert.match(portrait, /<button [^>]*aria-haspopup="dialog"/);
    assert.match(portrait, /<img [^>]*loading="lazy"/);
    assert.doesNotMatch(portrait, /<button [^>]*>[\s\S]*<a [^>]*>[\s\S]*<\/button>/);
    if (handle) assert.ok(portrait.includes(`href="https://www.instagram.com/${handle}"`));
    else assert.doesNotMatch(portrait, /<a /);
    for (const width of [480, 800, 1280, 2160]) {
      const path = `media/dystekt-${name.toLowerCase()}${width === 2160 ? "" : `-${width}`}.webp`;
      assert.ok(portrait.includes(`/${path} ${width}w`));
      await access(new URL(path, output));
    }
  }
  assert.doesNotMatch(lineup.match(/<dialog[\s\S]*?<\/dialog>/)[0], /<img /);
});

test("exports a non-interactive home portrait and the original media controls", async () => {
  const home = await html();
  const hero = home.match(/<section class="hero"[\s\S]*?<\/section>/)?.[0];
  assert.ok(hero);
  assert.equal(hero.match(/<img [^>]*dystekt-band-/g)?.length, 1);
  assert.ok(hero.includes("dystekt-band-640.webp 640w"));
  assert.ok(hero.includes("dystekt-band-3840.webp 3840w"));
  assert.match(hero, /<div class="portrait"><img /);
  assert.doesNotMatch(hero, /aria-haspopup="dialog"|zoom-icon|<dialog/);
  assert.match(hero, /<button [^>]+aria-label="Play Sneak Peek"/);
  assert.match(hero, /<input [^>]+aria-label="Seek through Sneak Peek"/);
  assert.match(hero, /href="\/music">Sneak Peek<\/a>/);
  assert.match(hero, /href="\/gigs">Upcoming shows/);
  const music = await html("music");
  assert.match(music, /class="preview" aria-haspopup="dialog"/);
  assert.match(music, /<audio [^>]*controls/);
  assert.match(music, /<source [^>]*dystekt-sneak-peek\.flac/);
  assert.match(music, /<a [^>]*href="\/media\/dystekt-sneak-peek\.flac"[^>]*download/);
  await access(new URL("media/dystekt-sneak-peek-waveform.svg", output));
});

test("keeps the original downloads and links recordings to their shows", async () => {
  const [resources, contact, videos, gigs] = await Promise.all([
    html("downloads"),
    html("contact"),
    readFile(new URL("../data/videos.json", import.meta.url), "utf8").then(JSON.parse),
    readFile(new URL("../data/gigs.json", import.meta.url), "utf8").then(JSON.parse),
  ]);
  assert.match(resources, /src="\/media\/stage-plot.png"/);
  await access(new URL("media/stage-plot.png", output));
  for (const page of [resources, contact]) {
    assert.match(page, /href="\/media\/Dystekt_Presskit.zip" download/);
    assert.match(page, /href="\/media\/Dystekt_Tech_Rider.pdf" download/);
  }
  for (const gig of gigs.events) {
    const date = gig.startDate.slice(0, 10);
    const video = videos.find(entry => entry.date === date);
    if (video) {
      const show = await html("gigs/" + date);
      assert.ok(show.includes(`href="${video.url}"`));
    }
  }
});

test("provides flat prefetch paths for navigation from the static export", async () => {
  await access(new URL("music/__next.music.__PAGE__.txt", output));
  await access(new URL("gigs/2027-03-12/__next.gigs.$d$iso.__PAGE__.txt", output));
});

test("past gig cards omit ticket sales and all cards omit view-flyer links", async () => {
  const gigs = await html("gigs");
  assert.doesNotMatch(gigs, /View flyer/);
  const pastSection = gigs.match(/<section[^>]*aria-labelledby="past-gigs-title"[\s\S]*?<\/section>/)?.[0];
  if (pastSection) {
    assert.doesNotMatch(pastSection, /Presale tickets|Presale link coming soon|Door tickets · no presale listed/);
  }
  const upcomingSection = gigs.match(/<section[^>]*aria-labelledby="upcoming-gigs-title"[\s\S]*?<\/section>/)?.[0];
  if (upcomingSection) {
    assert.match(upcomingSection, /Presale tickets|Presale link coming soon|Door tickets · no presale listed/);
  }
  for (const [section, other, target] of [[upcomingSection, pastSection, "past"], [pastSection, upcomingSection, "upcoming"]]) {
    if (!section) continue;
    const count = section.match(/<article class="gig-row">/g)?.length;
    assert.ok(section.includes(`(${count})</span>`));
    assert.equal(section.includes(`href="#${target}"`), Boolean(other));
  }
});

test("exports a square raster favicon discoverable by search crawlers", async () => {
  const home = await html();
  assert.match(home, /<link rel="icon" href="\/favicon.png" type="image\/png" sizes="192x192"/);
  assert.match(home, /<link rel="apple-touch-icon" href="\/apple-touch-icon.png"/);
  for (const [file, size] of [["favicon.png", 192], ["apple-touch-icon.png", 180]]) {
    const png = await readFile(new URL(file, output));
    assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
    assert.equal(png.readUInt32BE(16), size);
    assert.equal(png.readUInt32BE(20), size);
  }
});
