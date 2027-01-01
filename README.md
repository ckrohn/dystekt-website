# Dystekt

Official website for Dystekt, a melodic death metal band from Cologne, Germany.

## Pages

- `/` — band introduction, live line-up photos and social links
- `/gigs` — upcoming dates, details, and flyers
- `/music` — the current sneak peek player and lossless download
- `/photos` — Media opens the live archive with photos grouped by show and photographer credits
- `/videos` — live recordings and links back to gig details
- `/posters` — full-size flyers for past shows, newest first
- `/instagram` — locally illustrated Instagram posts and reels, with filters and direct links
- `/downloads` — press kit, tech rider, and future downloadable resources
- `/contact` — booking, press contact, and production resources
- `/imprint` — contact, legal notice, and privacy information

Gig entries and reusable venues live in `data/gigs.json`. An event's `startDate`
supplies its URL date and every displayed date format, while `venueId` references an
entry in `venues`. An event's optional `glow` is a translucent CSS color
matching its artwork, used on hover. Venue display addresses and structured data are derived from its
`name`, `street`, `postalCode`, `city`, and `country`. Event structured data also uses
`endDate`, `presalePrice`, `doorPrice`, `organizer`, `website`, and `ticket`.
Use `ticketType` to label a pass and `earlyBirdPrice` while the reduced price is available.
`website` is the official event page, while `ticket` must point directly to the presale page.
Each event's `bands` array lists the acts playing that date. Give each band a `name`
and an `instagram` URL (use `null` when no account is verified).
Set `info` to an array of sections with a `heading` and `paragraphs`, or to `null`
to omit it. A section can include its own `bands` for another day of a festival.
Music and audio-player entries live in
`data/music.json`; downloadable resources live in `data/downloads.json`. Add
the referenced source files under `public/media/`. `npm run build` regenerates responsive
WebP variants for the band photo, line-up and every event flyer before exporting the site.

`data/lineup.json` pairs each member with a live photograph and an optional Instagram handle.
For each `photo`, keep the uncropped 2160 × 1620 WebP in `public/media/` using the
specified filename plus `.webp`. The `position` percentage sets the horizontal focus
of the homepage crop. A portrait links to the member's Instagram profile when
`handle` is set. Use `null` for an unlinked portrait.

The live archive uses `data/live-photos.json`, keyed by each gig's YYYY-MM-DD date.
Store the uncropped web copies at `public/media/live/YYYY-MM-DD/<id>.webp`
(up to 2000 px on the long edge). Keep the camera originals outside the public
folder. Each photo needs its ID, actual width and height, and alt text. Optional
`position` sets the focus of the thumbnail. Use the first four entries for the
large left, upper middle, tall right and lower middle positions in that order.
The album's optional `credit` is an Instagram handle without the @ sign.
Run `npm run images` before local development to generate smaller previews.
Production builds also generate them. The original `live-pics` folders are
not required to build the site.

The first entry in `data/music.json` supplies the homepage player and keeps playing
while visitors browse. Set `artwork` to a local cover image path such as
`/media/cover.webp` to replace the guitar photo and show a small cover in the
player dock. Leave it `null` for the preview. The press kit and technical rider use the IDs `press-kit`
and `tech-rider` to pair the files with their contact options. If the stage layout
changes, update `public/media/stage-plot.png` from the rider's stage diagram.
Add Instagram posts to `data/instagram.json` in newest-first order. Use the public
post or reel URL ending in `/`, a brief descriptive `title`, and a local
`cover` path relative to `public/media/`. Live archive images use the
`live/YYYY-MM-DD/<id>-480.webp` format and pick up the album credit.
Use a show flyer or `dystekt-logo.svg` for announcements. Set `gig` to the
show date (YYYY-MM-DD) when a post covers a gig. Posts link to the event, and
the event links back to its newest related post. The photo and caption open the
original on Instagram. No Instagram frames load on the site.

## Local development

Requires Node.js 22.13 or newer.

```bash
npm install
npm run dev
```

## GitHub Pages

Run `npm run build` to generate the complete static website in `out/`. The
included GitHub Actions workflow publishes that directory, and `npm run deploy`
can publish it manually through the `gh-pages` package. The generated output
includes `CNAME` for `dystekt.band` and a `.nojekyll` marker.

Run the production build and static-output checks together with `npm test`.

## Search indexing

The canonical host is `https://dystekt.band`. Use paths without a trailing slash
in page metadata, internal links, and the sitemap. GitHub Pages serves the
canonical route from its flat HTML file. The postbuild script adds a small
`index.html` inside each matching directory with an immediate HTML redirect
for older links such as `/music/`. Both imprint variants use `noindex, follow`.
Keep the imprint, redirects and error pages out of the sitemap.

- After publishing, check that `/gigs/` and `/gigs/2026-10-23/` land on the
  same paths without the final slash. Check a fresh page load on both URLs.
- In Google Search Console, validate the fixed 404 group and use URL Inspection
  on the canonical URLs for important pages still awaiting a crawl.
- Check `https://dystekt.band/sitemap.xml` in Google Search Console and Bing Webmaster Tools.
- Inspect the generated event URLs with Google's Rich Results Test after deployment.
- Confirm that `https://www.dystekt.band` continues to redirect to the apex domain over HTTPS.

Live gig videos live in `data/videos.json`. Each entry requires `name`, `date`
(YYYY-MM-DD), and `url` (a YouTube video or Short URL). The overview at `/videos` uses
YouTube thumbnails and opens each video in a new tab. Rebuild to publish new
entries. The Posts section remains at `/instagram` so existing links continue to work.
