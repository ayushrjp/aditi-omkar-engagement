# Final testing report

**Project:** Aditi Rajput & Omkar Shinde engagement invitation
**Repository target:** <https://github.com/ayushrjp/aditi-omkar-engagement>
**Audit date:** 11 December 2026  
**Event time:** Monday, 14 December 2026 at 5:00 PM ONWARDS IST  
**Countdown target:** `2026-12-14T17:00:00+05:30`

## Result

The seven-scene static build completes successfully. Browser checks verified the scene flow, reveal, updated live countdown behavior, direction URL, final actions, and representative phone, tablet, laptop, and desktop layouts. Old time text embedded in the supplied opening, countdown, venue, and final artwork is covered in the rendered scenes by editable HTML time labels; the original art files are preserved. No browser console errors were observed.

## Scene and interaction checks

| Scene | Check | Result |
|---|---|---|
| 1 — Grand invitation | Approved opening artwork loads with corrected editable time overlay; Open Invitation advances to Scene 2 | Pass |
| 2 — Ganesh welcome | Approved artwork loads; Continue advances to Scene 3 | Pass |
| 3 — Envelope reveal | Envelope opens to a full-viewport invitation card with 5:00 PM ONWARDS; continue action works without card overflow | Pass |
| 4 — Meet the families | Approved artwork and family names display; no artificial human-figure animation; Continue advances | Pass |
| 5 — Countdown | Four changing time units; timestamp corresponds to 5:00 PM IST (`2026-12-14T17:00:00+05:30`); seconds update; timer is cleared on exit and resumed on return; zero state shows “THE CELEBRATION HAS BEGUN!” | Pass |
| 6 — Venue | Artwork’s embedded noon text is covered by an editable time label; event details show 5:00 PM ONWARDS IST; directions URL is correct; no-photos state is shown | Pass, with photo limitation |
| 7 — Final invitation | Embedded noon text is covered by an editable time label; Copy Invitation showed “LINK COPIED”; sharing text contains the new event time; Return to Beginning works | Pass |

Navigation through Scenes 1→7 and back to Scene 1 was exercised in the browser. The Maps destination URL was checked against the exact requested URL. Rendered scene text contains no old-time references; embedded source text is masked in Scenes 1, 5, 6, and 7. The approved venue-photo folder is empty, so there are no real gallery photos or gallery transitions to test.

## Responsive and visual checks

The seven scenes were checked at the requested sizes: **320×640, 360×800, 390×844, 430×932, 768×1024, 1280×720, 1366×768, 1440×900, and 1920×1080**. Checks included scene activation, image loading and aspect ratio, horizontal overflow, scene/control bounds, and visibility of primary actions.

- Artwork preserves its intrinsic ratio; it is contained rather than stretched.
- The decorative blurred duplicate-artwork layer is absent.
- No horizontal overflow or clipped primary controls remained in final viewport checks.
- Scene 3’s revealed card was checked at 320×640 and 1366×768; its text fits without an inner scrollbar.
- The responsive preview harness is `responsive-tests/phase1-preview.html`.

## Production and asset checks

- `npm run build` succeeded repeatedly and validated all seven manifest mappings.
- The generated static site was served from `dist/` at `http://127.0.0.1:8124/index.html`; it loaded seven scenes, GSAP, and the opening artwork with no console errors.
- `node --check` passed for `phase1.js`, `config.js`, and `scripts/build.js`; `git diff --check` passed.
- All seven referenced scene files were confirmed to exist and have WebP signatures. Supplied source artwork is retained alongside optimized WebP copies.
- Secret-pattern scan found no matches. `.env*`, dependencies, and build output are ignored.

## Browser screenshots

Captured from the browser preview with the completed reveal animation for Scene 3:

1. [Scene 1 — Opening](screenshots/scene-01-opening.jpg)
2. [Scene 2 — Ganesh welcome](screenshots/scene-02-ganesh-welcome.jpg)
3. [Scene 3 — Envelope reveal](screenshots/scene-03-envelope-reveal.jpg)
4. [Scene 4 — Families](screenshots/scene-04-families.jpg)
5. [Scene 5 — Countdown](screenshots/scene-05-countdown.jpg)
6. [Scene 6 — Venue](screenshots/scene-06-venue.jpg)
7. [Scene 7 — Final invitation](screenshots/scene-07-final.jpg)

## Known limitations / not claimed as verified

- No genuine venue photographs were supplied. The gallery therefore displays an explicit empty-state notice; photo-slide behavior has not been tested.
- No physical mobile device or native Maps application was tested. Browser testing confirmed the Maps link target; mobile app handoff depends on the visitor’s device/browser.
- CDN-delivered GSAP and Google Fonts require an internet connection; the site includes animation fallbacks, but offline CDN behavior was not separately network-isolated.
- The repository push and GitHub authentication have not yet been completed.
