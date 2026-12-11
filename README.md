# Aditi & Omkar — Engagement Invitation

A static, seven-scene digital engagement invitation using the supplied ruby, champagne-gold and warm-ivory artwork. The visitor journey uses the approved scene images with responsive HTML controls, GSAP-powered motion when available, and CSS/JavaScript fallbacks.

## Scene sequence

1. Grand invitation — opening artwork and **Open Invitation**
2. Ganesh welcome — approved devotional artwork
3. Envelope reveal — approved flattened envelope artwork followed by a full-screen HTML invitation presentation
4. Meet the families — approved gathering artwork and family message
5. Countdown — live timer to the event
6. Venue — Shreyash Banquets information and Google Maps directions
7. Final invitation — approved artwork, share/copy actions, and return to the beginning

The four scene assets originally supplied as PNGs with `.png.png` names are preserved. Optimized WebP copies are used by the site. `assets/scenes/scene-assets.json` is the asset manifest. The venue photo directory contains no venue photographs; the site does not present illustration artwork as a real venue photo.

## Technology

- HTML, CSS and vanilla JavaScript; no framework or npm dependencies
- GSAP 3.13 from jsDelivr for scene timelines, with CSS/JavaScript fallbacks
- Google Fonts (Cormorant Garamond, Great Vibes, Montserrat and Playfair Display)
- Responsive WebP artwork, with original supplied images retained

This is a static site; `npm run build` copies the production files into `dist/`. The build does not bundle external font or GSAP CDN resources.

## Local development

Requirements: Node.js for the asset-validation/copy build and Python 3 for the local server.

```bash
npm run build
npm start
```

Then open [http://127.0.0.1:8123](http://127.0.0.1:8123). To serve the production output instead, run `python -m http.server 8123 --directory dist --bind 127.0.0.1`.

## Project layout

```text
index.html                     Seven-scene page and live controls
style.css                      Existing project stylesheet
phase1.css                     Invitation scene layout, responsive styles and motion
phase1.js                      Navigation, GSAP timelines, timer and sharing
config.js                      Event configuration
assets/scenes/                 Approved artwork, preserved originals, optimized copies
assets/scenes/scene-assets.json Scene-to-image manifest
scripts/build.js               Static production build and asset validation
responsive-tests/              Browser preview harness
```

The venue photo directory is `assets/scenes/venue/`; supply genuine venue photos there before adding gallery slides. No photos are currently present.

## Event configuration

- Couple: Aditi Rajput & Omkar Shinde
- Event: Monday, 14 December 2026 at 5:00 PM onwards, India Standard Time
- Countdown target: `2026-12-14T17:00:00+05:30` (explicit UTC offset, independent of browser timezone)
- Venue: Shreyash Banquets, HXJQ+PGX, Phata, near Lifeline Hospital, Wagholi, Kesnand, Pune, Maharashtra 412207
- Directions: Google Maps directions URL is embedded in Scene 6.

Update `config.js`, the live scene content in `index.html`, and the countdown target in `phase1.js` together if event information changes.

## Production notes

- No forced audio playback or audio asset is included.
- The initial artwork is preloaded; scenes 4–7 load their images when entered.
- Respect for reduced-motion preferences is built in.
- There is no Vercel configuration or deployment step in this project yet.
- Run `npm run build` and the manual/browser checks recorded in `FINAL_TESTING_REPORT.md` before deploying.

GitHub repository: <https://github.com/ayushrjp/aditi-omkar-engagement>
