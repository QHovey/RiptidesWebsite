# Riptides Supporters Group website

Website for the Riptides, a San Diego FC supporters group.

The site is live at **https://www.riptidesclub.org**, served by GitHub Pages from the root of `main`.

## What's here

A one-page site with a fixed top menu (Home, Who we are, Gallery, Store, Contact, Frontera, plus Instagram, Threads, Facebook and Discord links). The top of the page is a real-time WebGL ocean at dawn with the Riptides logo rising over the horizon like the sun. It falls back to a painted gradient if WebGL is unavailable, and skips the animation for visitors who prefer reduced motion.

- `index.html`: page content only.
- `css/styles.css`: all styles. Colours, fonts and shared sizes are variables in `:root` at the top.
- `js/site.js`: the social links, defined once and added to the menu, Store and Contact.
- `js/nav.js`: top menu (mobile toggle, solid background on scroll, highlights the section in view).
- `js/ocean.js`: the ocean and sunrise animation in the hero.
- `assets/logos/`: Riptides logo, favicons and partner logos. `assets/icons/`: social logos (from Simple Icons). `assets/gallery_media/`: gallery photos.
- `CNAME` tells GitHub Pages to serve the site at `www.riptidesclub.org`.
- `.nojekyll` serves the files as-is, without a Jekyll build.

To preview locally, open `index.html` in a browser.
