# Reality Test — prototype preview

Static prototype of the Reality Test website, hosted temporarily on GitHub Pages.

**Live URL:** https://fifecic.github.io/RealityTest/

## What this is

A static build of the brochure prototype plus the format prototypes. It exists so the site can be
seen, shared, and iterated on from any device. It is **not** a published product.

## Pages

| Path | What it is | Status |
|---|---|---|
| `index.html` | Landing page, build status, mechanic prototypes | Working |
| `topics/factor-deck.html` | Judge a figure on one stated factor, one card at a time | Prototype — placeholder subjects |
| `topics/spectrum.html` | Place a figure on a two-axis map, then give the reason | Prototype — placeholder subjects |
| `topics/gb-news.html` | Full topic-format demo (claims, slider, actors, chain, actions) | Format demo — scores are placeholders |
| `topics/drug-deaths.html` | Claim-trace prototype (Scotland vs England drug-death recording) | Prototype — some figures unverified |
| `topics/face-value.html` | Layout prototype | Prototype — placeholder figures |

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

There is no build step. Edit the HTML/CSS directly and push to `main`; GitHub Pages serves the
repository root (`build_type: legacy`).

- `assets/style.css` — shared design system
- `assets/script.js` — mobile nav, reveal-on-scroll, stance slider
- `.nojekyll` — tells Pages to serve files as-is (no Jekyll processing)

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
