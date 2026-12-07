# Shuhao Hu — Learning Design Portfolio

Live site: https://shuhao-sabrina-hu.github.io/

A personal learning design portfolio with an illustrated bookshelf homepage,
accessible project dialogs, a gently animated blossom canopy, selective text
emphasis, and a draggable companion based on Fantuan, the owner's cat.

## Publishing and editing

GitHub Pages publishes `main` from `/(root)`. No build server, framework, backend
or external runtime service is required.

The published `index.html` includes the page structure, styles and interaction
scripts together. Images, favicon and fonts remain in the existing `assets/`
directory. Keep those assets when updating the homepage. The separate legacy
`style.css` and `app.js` are retained for history but are not loaded by this edition.

Editable modular source and a standalone preview are maintained alongside the
local portfolio project. Make changes in those source files and regenerate the
publishing edition, preserving the script order and bundled notices.

## Interaction and accessibility

Project cards open keyboard-accessible dialogs. Fantuan can be dragged with a
pointer or moved with the arrow keys when focused; clicking or pressing Enter
makes the cat wave. Minimize and restore controls keep it optional, and the last
position is saved locally. It hides while a project dialog is open.

The Reduce motion control and system preference pause decorative animation.
The portrait remains above the blossom canopy. Mobile layouts use lighter motion.

## Credits

Portfolio copy and the portrait come from the owner's original Google Sites:
https://sites.google.com/view/bellas-ldt-portfolio/home . CV and certificate links
retain their existing Google Drive access settings.

The bookshelf is inspired by MotionSites Folio Books Hero, with original book
illustrations. Fantuan is an original SVG illustration based on the owner's cat
photo. Oil Motion's interaction-design guidance informed the companion, implemented
with native SVG/CSS rather than generated video.

Neon Logo, Glow Cursor and Depth Text are adapted from React Bits. The tree is
adapted from Originkit's Moonlit Petals. Source links and applicable terms are
preserved in the third-party-notices comment at the end of `index.html`.

DM Sans, DM Serif Display and Caveat font licenses remain in `assets/fonts/OFL-*.txt`.
