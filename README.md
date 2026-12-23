# Riptides Supporters Group website

Website for the Riptides, a San Diego FC supporters group.

The site is live at **https://www.riptidesclub.org**, served by GitHub Pages from the root of `main`.

## What's here

A home page and a chants page, with a fixed top menu: Home (hover or tap to see Who we are, Gallery, Store and Contact), Chants, Frontera, and Instagram, Threads, Facebook and Discord links. The top of the page is a real-time WebGL ocean at dawn with the Riptides logo rising over the horizon like the sun. It falls back to a painted gradient if WebGL is unavailable, and skips the animation for visitors who prefer reduced motion.

- `index.html`: the home page (Home, Who we are, Gallery, Store, Contact), served at www.riptidesclub.org.
- `pages/chants.html`: the lyrics to every chant. Its menu is a copy of the home page's: change both together.
- `home.html`: forwards www.riptidesclub.org/home to the home page.
- `css/styles.css`: all styles. Colours, fonts and shared sizes are variables in `:root` at the top.
- `js/site.js`: the social links, defined once and added to the menu, Store and Contact on every page.
- `js/nav.js`: top menu (Home dropdown, solid background on scroll, highlights the section in view).
- `js/gallery.js`: the arrows on the gallery carousel. The photos themselves are listed in `index.html`: a new photo in `assets/gallery_media/` needs a matching entry there.
- `js/chants.js`: on the chants page, opens a chant full screen when it's clicked or tapped.
- `js/ocean.js`: the ocean and sunrise animation in the hero.
- `assets/logos/`: Riptides logo, favicons and partner logos. `assets/icons/`: social logos (from Simple Icons). `assets/gallery_media/`: gallery photos.
- `CNAME` tells GitHub Pages to serve the site at `www.riptidesclub.org`.
- `.nojekyll` serves the files as-is, without a Jekyll build.

To preview locally, run `python -m http.server` in this folder and open http://localhost:8000. (Opening the files directly works too, but the chants page's menu links back to the home page only work through a server.)
