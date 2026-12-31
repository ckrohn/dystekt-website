# Dystekt

Official website for Dystekt, a melodic death metal band from Cologne, Germany.

## Pages

- `/` — band introduction, live line-up gallery and social links
- `/gigs` — upcoming dates, details, and flyers
- `/music` — the current sneak peek player and lossless download
- `/videos` — live recordings and links back to gig details
- `/instagram` — captioned Instagram posts and reels, with filters and direct links
- `/downloads` — press kit, tech rider, and future downloadable resources
- `/contact` — booking, press contact, and production resources
- `/imprint` — contact, legal notice, and privacy information

Gig entries and reusable venues live in `data/gigs.json`. An event's `startDate`
supplies its URL date and every displayed date format, while `venueId` references an
entry in `venues`. Venue display addresses and structured data are derived from its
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
of the homepage crop. The gallery always shows the whole frame.

The first entry in `data/music.json` supplies the homepage player and keeps playing
while visitors browse. The press kit and technical rider use the IDs `press-kit`
and `tech-rider` to pair the files with their contact options. If the stage layout
changes, update `public/media/stage-plot.png` from the rider's stage diagram.
Add captioned embed URLs to `app/instagram/page.tsx` to update the Posts page.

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

## SEO deployment checklist

- Verify `https://dystekt.band` in Google Search Console and Bing Webmaster Tools.
- Submit `https://dystekt.band/sitemap.xml` in both services.
- Inspect the generated event URLs with Google's Rich Results Test after deployment.
- Confirm that `https://www.dystekt.band` continues to redirect to the apex domain over HTTPS.

Live gig videos live in `data/videos.json`. Each entry requires `name`, `date`
(YYYY-MM-DD), and `url` (a YouTube video or Short URL). The overview at `/videos` uses
YouTube thumbnails and opens each video in a new tab. Rebuild to publish new
entries. The Posts section remains at `/instagram` so existing links continue to work.
