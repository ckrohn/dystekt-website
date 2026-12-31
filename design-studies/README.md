# Dystekt design studies

## Silver and Framed

Open `silver.html` to compare two monochrome treatments of the Ember homepage. Silver fills the screen with the photograph. Framed overlaps the wordmark with the edge of a photographic print. Original Ember is included for comparison. The two new homepages share the same interior pages.

Use the page menu or follow the site links. Gigs shows the next two bills together on wide screens. On a phone, each event puts the times, prices and ticket links before the full flyer. Where recordings are available, the event links back to YouTube. Music includes the waveform and native audio controls. Posts filters the original captioned embeds by type. The stage plot in Downloads comes from page two of the band's rider. The two contact options pair each enquiry with its relevant file.

## Earlier studies

Open `index.html` in a browser. Switch designs to compare the same page. Use the phone button to narrow the preview, the page menu to jump to a show and the arrow to open the design in its own tab. Press play on the homepage and follow a link inside the site to keep listening while you browse.

- **Ember** places the white logo over the band portrait, with copper light along the edges. Fans can hear Sneak Peek and see the next date on the opening screen.
- **Overprint** uses the red and black ink, slanted type and bold dates of a gig poster. The original full-colour gig flyers still open at full size.
- **Blue Hour** pairs the photo with a CSS record that turns during playback. It illustrates the digital preview. There is no physical release announcement.
- **Current** shows the existing layout with the same snapshot and prototype controls.

## Scope

All three use the band's own photography, logo, flyers, waveform and audio. The colour treatments and record are CSS. No AI-generated images are included.

The 15 views use a fixed snapshot of the site from 31 December 2026. This includes six individual gig pages and 19 captioned Instagram embeds. Show status reflects that snapshot. Instagram, videos and outbound links need an internet connection and can be affected by browser privacy settings.

These previews run independently from the website. Navigation, playback and photo zoom run locally. Changing designs or using the viewer's page menu reloads the preview and stops playback.

## Project notes

In the source repository, run `node design-studies/snapshot.mjs` after a site build to refresh `pages.js` and `base.css`. The portable copy contains the prebuilt snapshot. Each design has its own stylesheet, with shared rules in `studies.css`.

The previews use Anton, EB Garamond, Source Sans 3, Barlow Condensed, Cinzel and Lucide. License files are alongside the assets.
