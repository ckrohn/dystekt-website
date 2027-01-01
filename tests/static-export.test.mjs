import assert from "node:assert/strict";
import { access, readdir, readFile } from "node:fs/promises";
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

  assert.match(home, /Dystekt formed in July 2025/);
  assert.match(home, /death metal <span>from Cologne\.<\/span>/);
  assert.match(home, /Follow the noise\./);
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
  assert.match(instagramHtml, /instagram\.com\/p\/De4JL2ENBMu/);
  assert.match(instagramHtml, /instagram\.com\/reel\/DeSFrtUI5iS/);
  assert.match(instagramHtml, /instagram\.com\/p\/DeH9NkIxbas/);
  assert.doesNotMatch(instagramHtml, /DeASgHbiH7W/);
  assert.doesNotMatch(instagramHtml, /DfXNiYgsX4v/);
  assert.match(instagramHtml, /instagram\.com\/p\/DdzeMXURUfB/);
  assert.match(instagramHtml, /instagram\.com\/p\/DdOYBLVjSrL/);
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
      assert.ok(eventHtml.replaceAll("\u00a0", " ").includes(`${gig.earlyBirdPrice} € early bird · ${gig.presalePrice} € advance`));
    }
    assert.equal(eventData.offers.priceCurrency, "EUR");
    assert.ok(!("validFrom" in eventData.offers));
    assert.equal(eventData.offers.url, gig.ticket ?? `https://dystekt.band/gigs/${iso}`);
    assert.equal(eventData.sameAs, gig.website ?? undefined);
    if (gig.website) assert.ok(eventHtml.includes(gig.website));
    assert.equal(eventData.organizer?.name, gig.organizer ?? undefined);
    assert.equal(eventData.location.name, venue.name);
    assert.equal(eventData.location.address.addressCountry, venue.country);
    assert.deepEqual(eventData.performer.map((band) => band.name), gig.bands.map((band) => band.name));
    assert.equal(
      eventData.performer.find((band) => band.name.toLowerCase() === "dystekt").email,
      "mailto:contact@dystekt.band",
    );
    for (const band of gig.bands) {
      assert.ok(eventHtml.includes(band.name));
      if (band.instagram) assert.ok(eventHtml.includes(`href="${band.instagram}"`));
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
  const upcoming = listing.match(/<section [^>]*id="upcoming"[^>]*>(.*?)<\/section>/s)?.[1];
  for (const page of upcoming?.includes("/gigs/2027-03-12") ? [event, upcoming] : [event]) {
    assert.ok(page.includes("Friedrich-Ebert-Platz 5, 51373 Leverkusen-Wiesdorf"));
    assert.ok(page.includes("<dt>Two-day pass</dt>"));
    const prices = page.replaceAll("\u00a0", " ");
    assert.ok(prices.includes("29 € early bird · 35 € advance"));
    assert.ok(prices.includes("35 € advance · 40 € door"));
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

test("music and line-up structured data match the public tracks and profiles", async () => {
  const [home, music, lineup, trackList] = await Promise.all([
    html(), html("music"),
    readFile(new URL("../data/lineup.json", import.meta.url), "utf8").then(JSON.parse),
    readFile(new URL("../data/music.json", import.meta.url), "utf8").then(JSON.parse),
  ]);
  const group = jsonLd(home).find(item => item["@type"] === "MusicGroup");
  assert.deepEqual(group.member.map(item => item.name), lineup.members.map(member => member.name));
  for (const [i, member] of lineup.members.entries()) {
    const url = member.handle ? `https://www.instagram.com/${member.handle}` : undefined;
    assert.equal(group.member[i].sameAs, url);
    assert.equal(group.member[i].image, `https://dystekt.band/media/${member.photo}.webp`);
  }
  const tracks = jsonLd(music).flat().filter(item => item["@type"] === "MusicRecording");
  assert.equal(tracks.length, trackList.tracks.length);
  for (const [i, track] of trackList.tracks.entries()) {
    assert.equal(tracks[i].byArtist["@id"], group["@id"]);
    assert.equal(tracks[i].name, track.name);
    assert.equal(tracks[i].audio.contentUrl, `https://dystekt.band${track.file}`);
    assert.equal(tracks[i].audio.encodingFormat, track.mimeType);
  }
});

test("the sitemap covers exactly the crawlable pages and all their images exist", async () => {
  const sitemap = await readFile(new URL("sitemap.xml", output), "utf8");
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
  const files = (await readdir(output, { recursive: true }))
    .map(file => file.replaceAll("\\", "/"))
    .filter(file => file.endsWith(".html") && !file.endsWith("/index.html") &&
      !["404.html", "_not-found.html", "imprint.html"].includes(file));
  const expected = files.map(file =>
    file === "index.html" ? "https://dystekt.band" : `https://dystekt.band/${file.slice(0, -5)}`);
  assert.deepEqual(urls.sort(), expected.sort());
  const titles = new Set();
  const descriptions = new Set();
  for (const url of urls) {
    const page = await html(new URL(url).pathname.slice(1));
    const head = page.split("</head>")[0];
    assert.doesNotMatch(head, /noindex|http-equiv="refresh"/i, url);
    assert.equal(head.match(/rel="canonical"/g)?.length, 1, url);
    assert.ok(head.includes(`rel="canonical" href="${url}"`), url);
    assert.ok(head.includes(`property="og:url" content="${url}"`), url);
    assert.match(head, /property="og:image" content="https:\/\/dystekt\.band\/media\//, url);
    const title = head.match(/<title>(.+?)<\/title>/)?.[1];
    const description = head.match(/name="description" content="([^"]+)"/)?.[1];
    assert.ok(title && description, url);
    assert.ok(!titles.has(title) && !descriptions.has(description), url);
    titles.add(title);
    descriptions.add(description);
    assert.equal(page.match(/<h1[ >]/g)?.length, 1, url);
  }
  const images = [...sitemap.matchAll(/<image:loc>(.*?)<\/image:loc>/g)].map(match => match[1]);
  assert.ok(images.includes("https://dystekt.band/media/dystekt-band-1920.webp"));
  const gigs = JSON.parse(await readFile(new URL("../data/gigs.json", import.meta.url), "utf8"));
  for (const gig of gigs.events) assert.ok(images.includes(`https://dystekt.band${gig.image}`));
  for (const image of images) {
    assert.equal(new URL(image).origin, "https://dystekt.band");
    await access(new URL(new URL(image).pathname.slice(1), output));
  }
});

test("links directly to canonical pages and redirects the old slash URLs to their exact targets", async () => {
  const pages = [
    "",
    "gigs",
    "music",
    "photos",
    "videos",
    "posters",
    "instagram",
    "downloads",
    "contact",
    "imprint",
    ...JSON.parse(await readFile(new URL("../data/gigs.json", import.meta.url), "utf8"))
      .events.map((gig) => `gigs/${gig.startDate.slice(0, 10)}`),
  ];

  for (const page of pages) {
    const content = await html(page);
    const links = internalPageLinks(content);
    assert.ok(
      links.every((href) => href === "/" || !href.endsWith("/")),
      `${page || "home"} contains a non-canonical internal page link: ${links.join(", ")}`,
    );
    if (!page) continue;
    const alias = await html(`${page}/index`);
    for (const version of [alias, content]) {
      assert.ok(version.includes(`rel="canonical" href="https://dystekt.band/${page}"`), page);
      assert.equal(version.includes('content="noindex, follow"'), page === "imprint", page);
    }
    assert.ok(alias.includes(`http-equiv="refresh" content="0; url=/${page}"`), page);
    assert.ok(alias.includes(`<a href="/${page}">`), page);
  }
  await assert.rejects(access(new URL("404/index.html", output)), { code: "ENOENT" });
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
    assert.doesNotMatch(overview, /<dialog[^>]*class="(?!mobile-menu)/);
    assert.match(overview, /Watch on YouTube/);
    assert.ok(sitemap.includes("/videos<"));
  }
});

test("keeps page titles separate from photos, profile links and show navigation", async () => {
  for (const route of ["gigs", "photos", "videos", "posters", "instagram", "downloads", "contact", "imprint"]) {
    const page = await html(route);
    const mast = page.match(/<header class="mast[^"]*">[\s\S]*?<\/header>/)?.[0];
    assert.ok(mast?.includes("<h1>"), route);
    const archiveTabs = mast.match(/<nav aria-label="Live archive"[^>]*>.*?<\/nav>/)?.[0];
    if (["photos", "videos", "posters"].includes(route)) {
      assert.deepEqual(internalPageLinks(archiveTabs), ["/photos", "/videos", "/posters"]);
      assert.ok(archiveTabs.includes(`aria-current="page" href="/${route}"`));
      assert.ok(page.includes('href="/photos">Media</a>'));
    } else {
      assert.equal(archiveTabs, undefined);
    }
    assert.doesNotMatch(mast.replace(archiveTabs ?? "", ""), /<img|<a |<button/, route);
  }
});

test("the photo archive pairs every image, photographer and gig with the right show", async () => {
  const [page, gigs, sitemap] = await Promise.all([
    html("photos"), html("gigs"), readFile(new URL("sitemap.xml", output), "utf8"),
  ]);
  const albums = JSON.parse(await readFile(new URL("../data/live-photos.json", import.meta.url), "utf8"));
  const dates = Object.keys(albums).sort().reverse();
  const sections = [...page.matchAll(/<section [^>]*id="show-([^"]+)"[^>]*>(.*?)<\/section>/gs)];
  assert.deepEqual(sections.map(match => match[1]), dates);
  let total = 0;
  for (const [, date, section] of sections) {
    const { photos, credit } = albums[date];
    const link = `href="/photos#show-${date}"`;
    assert.ok(gigs.includes(link) && (await html("gigs/" + date)).includes(link));
    assert.ok(section.includes(`href="/gigs/${date}"`));
    if (credit) assert.ok(section.includes(`href="https://www.instagram.com/${credit}"`));
    else assert.doesNotMatch(section, /Photos by/);
    assert.equal(section.match(/aria-haspopup="dialog"/g).length, photos.length);
    assert.equal(new Set(photos.map(photo => photo.id)).size, photos.length);
    for (const { id, width, height, alt } of photos) {
      const base = `media/live/${date}/${id}`;
      assert.ok(alt && width > 0 && height > 0);
      assert.ok(section.includes(`src="/${base}.webp"`));
      assert.ok(sitemap.includes(`<image:loc>https://dystekt.band/${base}.webp</image:loc>`));
      for (const size of [480, 960].filter(size => size < width)) {
        assert.ok(section.includes(`/${base}-${size}.webp ${size}w`));
        await access(new URL(`${base}-${size}.webp`, output));
      }
      total++;
    }
  }
  assert.ok(page.replaceAll("<!-- -->", "").includes(`Photos <span>${total}</span>`));
});

test("the poster collection matches the past gigs and links back to event details", async () => {
  const [gigs, posters] = await Promise.all([html("gigs"), html("posters")]);
  const past = gigs.match(/<section [^>]*id="past"[\s\S]*?<\/section>/)?.[0] ?? "";
  const shows = content => [...new Set(internalPageLinks(content).filter(url => url.startsWith("/gigs/")))];
  const expected = shows(past);
  assert.deepEqual(shows(posters), expected);
  assert.equal((posters.split("<main>")[1].match(/aria-haspopup="dialog"/g) ?? []).length, expected.length);
  assert.ok(posters.replaceAll("<!-- -->", "").includes(`Posters <span>${expected.length}</span>`));
});

test("renders local Instagram previews with captions, filters and original post links", async () => {
  const page = await html("instagram");
  assert.match(page, /class="profile" href="https:\/\/www\.instagram\.com\/dystektofficial\/"[^>]*>[\s\S]*?@dystektofficial/);
  assert.match(page, /role="group" aria-label="Instagram post type"/);
  assert.match(page, /aria-pressed="true">All/);
  assert.match(page, /aria-pressed="false">Reels/);
  assert.doesNotMatch(page, /<iframe|\/embed\/captioned/);
  const entries = [...page.matchAll(/<article id="post-[\w-]+" class="instagram-post">([\s\S]*?)<\/article>/g)];
  assert.ok(entries.length >= 19);
  const shortcodes = new Set();
  for (const [index, [, entry]] of entries.entries()) {
    assert.match(entry, /<h3><a [^>]+>[^<]+<\/a><\/h3>/);
    const url = entry.match(/<a class="post-cover [^"]+" href="(https:\/\/www\.instagram\.com\/(?:p|reel)\/[\w-]+\/)"/)?.[1];
    const image = entry.match(/<img [^>]*src="(\/media\/[^"]+)"/)?.[1];
    assert.ok(image && url, `Missing teaser ${index + 1}`);
    await access(new URL(image.slice(1), output));
    assert.ok(entry.includes(`href="${url}"`));
    assert.ok(entry.includes(`loading="${index === 0 ? "eager" : "lazy"}"`));
    shortcodes.add(new URL(url).pathname.split("/")[2]);
  }
  assert.equal(shortcodes.size, entries.length);
  for (const id of ["DhQGk8alQss", "DhFrW2JPRDL", "DdcO3yrj_H_", "DcQ-WewlQje", "Db-323uiEQE"]) {
    assert.ok(shortcodes.has(id), `Missing Instagram teaser ${id}`);
  }
  assert.ok(page.includes('href="/gigs/2026-10-03"'));
  const posts = JSON.parse(await readFile(new URL("../data/instagram.json", import.meta.url), "utf8"));
  assert.equal(posts.length, entries.length);
  for (const [i, post] of posts.entries()) {
    assert.match(post.url, /^https:\/\/www\.instagram\.com\/(?:p|reel)\/[\w-]+\/$/);
    assert.ok(entries[i][1].includes(`href="${post.url}"`));
    assert.ok(entries[i][1].includes(`src="/media/${post.cover}"`));
    if (post.gig) assert.ok(entries[i][1].includes(`href="/gigs/${post.gig}"`));
  }
  for (const date of new Set(posts.map(post => post.gig).filter(Boolean))) {
    const show = await html(`gigs/${date}`);
    const fragment = show.match(/href="\/instagram#([^"]+)"/)?.[1];
    assert.ok(fragment && page.includes(`id="${fragment}"`), date);
  }
});

test("links line-up portraits to Instagram only for members with a handle", async () => {
  const home = await html();
  const lineup = home.match(/<section id="line-up"[^>]*>([\s\S]*?)<\/section>/)?.[1];
  assert.ok(lineup);
  assert.match(lineup, /^\s*<ul\b/);
  assert.doesNotMatch(lineup, /\bTBA\b/);
  assert.doesNotMatch(lineup, /<dialog|<button|aria-haspopup/);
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
    assert.match(portrait, /<img [^>]*loading="lazy"/);
    if (handle) {
      assert.equal(portrait.match(/<a /g)?.length, 1);
      assert.ok(portrait.includes(`href="https://www.instagram.com/${handle}"`));
      assert.match(portrait, /<a [^>]*target="_blank"[^>]*>[\s\S]*<img [^>]*>[\s\S]*<h3[\s\S]*<\/a>/);
    } else {
      assert.doesNotMatch(portrait, /<a |tabindex|social-icon/);
    }
    for (const width of [480, 800, 1280, 2160]) {
      const path = `media/dystekt-${name.toLowerCase()}${width === 2160 ? "" : `-${width}`}.webp`;
      assert.ok(portrait.includes(`/${path} ${width}w`));
      await access(new URL(path, output));
    }
  }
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
  // The waveform reserves its space before hydration. Seeking requires a known duration.
  assert.match(hero, /<div class="wave"[^>]*><\/div>/);
  assert.doesNotMatch(hero, /<input [^>]*type="range"/);
  assert.match(hero, /href="\/music">Sneak Peek<\/a>/);
  if (home.includes('id="next-show"')) {
    assert.match(hero, /href="#next-show">Upcoming shows/);
  } else {
    assert.match(hero, /href="\/gigs">All shows/);
  }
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
    assert.doesNotMatch(pastSection, /Presale tickets|Presale link coming soon|Door tickets · no presale listed|<dl>/);
    const albums = JSON.parse(await readFile(new URL("../data/live-photos.json", import.meta.url), "utf8"));
    const videos = JSON.parse(await readFile(new URL("../data/videos.json", import.meta.url), "utf8"));
    for (const [, card] of pastSection.matchAll(/<article [^>]*>(.*?)<\/article>/gs)) {
      const date = card.match(/href="\/gigs\/([\d-]+)"/)?.[1];
      assert.ok(date);
      const count = albums[date]?.photos.length;
      if (count) {
        assert.ok(card.includes(`href="/photos#show-${date}"`));
        assert.ok(card.replaceAll("<!-- -->", "").includes(`${count} ${count === 1 ? "photo" : "photos"}`));
      }
      const recording = videos.find(video => video.date === date);
      if (recording) assert.ok(card.includes(`href="${recording.url}"`));
    }
  }
  const upcomingSection = gigs.match(/<section[^>]*aria-labelledby="upcoming-gigs-title"[\s\S]*?<\/section>/)?.[0];
  if (upcomingSection) {
    const config = JSON.parse(await readFile(new URL("../data/gigs.json", import.meta.url), "utf8"));
    for (const [, card] of upcomingSection.matchAll(/<article [^>]*>(.*?)<\/article>/gs)) {
      const date = card.match(/href="\/gigs\/([\d-]+)"/)?.[1];
      const gig = config.events.find(item => item.startDate.slice(0, 10) === date);
      assert.ok(gig);
      const venue = config.venues.find(item => item.id === gig.venueId);
      assert.match(card, /Presale tickets|Presale link coming soon|Door tickets · no presale listed/);
      assert.match(card, /<dt>Address<\/dt>.*<dt>Line-up<\/dt>/s);
      assert.ok(card.includes(`${venue.street}, ${venue.postalCode} ${venue.city}`));
      for (const band of gig.bands) {
        assert.ok(card.includes(band.name));
        if (band.instagram) assert.ok(card.includes(`href="${band.instagram}"`));
      }
    }
  }
  for (const [section, other, target] of [[upcomingSection, pastSection, "past"], [pastSection, upcomingSection, "upcoming"]]) {
    if (!section) continue;
    const count = section.match(/<article class="gig-row"[^>]*>/g)?.length;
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
