# Dystekt website proposal 1 · Band photo

Open [review.html](review.html) in a browser to compare both designs across all 15 views at desktop and mobile widths. Choose **Band photo** or **Artwork** to switch designs on the same page. Use the arrow keys to change pages. **Try prototype** opens the corresponding working view. [index.html](index.html) starts this prototype on the band page.

## Direction

The opening pairs Dystekt’s wordmark with the original monochrome portrait. A single photo fades into black, so the brick wall ends with the photo even on tall screens. A short line underneath the logo gives the genre and city. Section headings stand on their own. Red draws attention to play, tickets and booking.

## What to review

- The homepage keeps every face visible and lets visitors enlarge the original image. The next gig links straight to its date.
- Gigs show the bill, poster, timings, prices and links together. The six detail pages preserve the individual event notes. On phones the flyer and facts stack and the original artwork opens on tap.
- The player uses the band's FLAC and its amplitude data. Both live clips link to YouTube and back to the corresponding event.
- The Posts page loads the 15 captioned embeds on request. Each entry also links directly to Instagram. External content needs an internet connection and can be affected by browser settings.
- Downloads and Contact keep the original files and email links. Imprint retains the legal and privacy copy. The 404 keeps the five-second redirect in the prototype.

## Preview scope

This is a local design proposal. Nothing here changes the Next.js app, its production routes, data, metadata or export. The prototype uses hash links so it works without a development server. The review shows fixed captures from 31 December 2026. The prototype sorts upcoming and past gigs using the viewing date. Links to tickets, artist profiles and other platforms are real.

The content snapshot comes from the repository's event, music, video and download data, post list and exported copy. To refresh it after building the main site, run `node proposal/snapshot.mjs` from the repository root. The saved review images are independent of this step.

All photography, flyers, the logo and media come from the band website. No AI-generated images are included. The typefaces and Lucide interface icons are bundled with their licenses in the assets folder.
