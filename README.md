# Reality Test — prototype preview

**Status:** working  
**Category:** F  
**Created:** 2026-10-27  
**Last updated:** 2026-12-17  
**Owner:** FifeCIC

Static prototype of the Reality Test website, hosted temporarily on GitHub Pages.

**Live URL:** https://fifecic.github.io/RealityTest/

## What this is

A static build of the brochure prototype plus the format prototypes. It exists so the site can be
seen, shared, and iterated on from any device. It is **not** a published product.

## Pages

| Path | What it is | Status |
|---|---|---|
| `index.html` | Landing page, build status, mechanic prototypes | Working |
| `topics/factor-deck.html` | Judge a figure on one stated factor, one card at a time | React/Vite proof of value — placeholder subjects |
| `topics/spectrum.html` | Place a figure on a two-axis map, then give the reason | Prototype — placeholder subjects |
| `topics/gb-news.html` | Full topic-format demo (claims, slider, actors, chain, actions) | Format demo — scores are placeholders |
| `topics/drug-deaths.html` | Claim-trace prototype (Scotland vs England drug-death recording) | Prototype — some figures unverified |
| `topics/face-value.html` | Layout prototype | Prototype — placeholder figures |
| `cards/index.html` | Browse the current card collection | Fictional sample only |
| `cards/example-household-savings/` | Short browser carousel and full card analysis | Generated from one JSON record; fictional sample only, not a social-image export |

## Editorial rules

- Nothing here should be quoted as fact until it is marked verified.
- Unverified figures stay marked `CLAIMED — UNVERIFIED`; do not remove a marker to make a page look
  finished.
- Pages carry `<meta name="robots" content="noindex">` while figures are unverified. Remove that only
  when the page is verified and approved for indexing.
- The strongest counter-case panel appears at equal weight and is never hidden behind a toggle
  (integrity rule 1).
- **No contact address at a domain we do not own.** The address published today is an interim
  working mailbox; it changes when the Reality Test domain exists.

## Editing

The Factor Deck is the first React/Vite proof of value. The other content pages remain static HTML so
their explanatory content stays available without client-side rendering. This does not yet convert
the whole site or change its live GitHub Pages deployment.

```powershell
npm ci
npm test
npm run build
npm run preview
```

- `src/factor-deck/` — React components and tested deck-state transitions
- `content/cards/` — canonical card records; only clearly labelled samples exist today
- `src/cards/render.js` — record validation and static card-page rendering
- `scripts/generate-card-pages.js` — regenerate the card index and permalink pages
- `assets/cards.js` — accessible, keyboard-operable three-slide summary
- `topics/factor-deck.css` — Factor Deck styles
- `assets/style.css` — shared static-page design system
- `assets/script.js` — static-page mobile nav, reveal-on-scroll, stance slider
- `vite.config.js` — multi-page build using the `/RealityTest/` Pages base
- `.nojekyll` and `robots.txt` — copied into the build output for Pages

`npm run dev` and `npm run build` regenerate the card pages from `content/cards/`. Do not edit the
generated files under `cards/` directly. The sample has no sources and cannot pass the verified or
published card-state checks.

GitHub Pages still serves the root from the legacy `main` branch. Do not switch it to the Actions
build until the proof is reviewed and the complete deployment is verified.

### Moving to React

GitHub Pages serves static files, so React works — the build runs in GitHub Actions and publishes
`dist/`. This organisation already does exactly that for `FifeCIC/Uni-HOTAS`, whose
`.github/workflows/deploy-pages.yml` runs `vite build --base=/Uni-HOTAS/` and uploads `dist/`.

Two constraints that shape the migration:

1. **Pages has no server.** A vote count, an account or an aggregate needs an API somewhere else.
2. **A client-rendered SPA is weak for search.** A site whose credibility is its product should
   prerender its content pages, or keep them static.

## Source of the content

This repository is the **canonical** source. The earlier PHP prototype
(`C:\wamp64\www\perspectivehub-website`) is **superseded** and must not become the editable original
again — anything worth keeping is ported here. Two copies drift, and only one gets the next fix.

## Related

- Product definition, page templates and the naming decision:
  `G:\My Drive\Project Management\Live\PerspectiveHub-Documentation\`
- Organisation site: `FifeCIC/FifeCIC.Scot` (private, PHP — cannot be served by Pages)
