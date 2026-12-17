const CARD_SCHEMA = 'reality-test.card/v1';
const CARD_TYPES = new Set(['claim-test', 'challenge', 'perspective', 'correction']);
const CARD_STATES = new Set(['sample', 'draft', 'verified', 'published', 'corrected']);
const REQUIRED_TEXT = [
  'id',
  'title',
  'collection',
  'subject',
  'publicationState',
  'asAt',
  'claim',
  'claimSourceNote',
  'directFacts',
  'widerContext',
  'perspectiveStrengths',
  'counterCase',
  'verdict',
  'limitations',
];

function isCalendarDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
}

export function validateCardRecord(card) {
  const errors = [];
  if (!card || typeof card !== 'object' || Array.isArray(card)) {
    throw new Error('Card record must be an object.');
  }
  if (card.schema !== CARD_SCHEMA) errors.push(`schema must be ${CARD_SCHEMA}`);
  if (!CARD_TYPES.has(card.type)) errors.push('type must be a supported card type');
  if (!CARD_STATES.has(card.publicationState)) errors.push('publicationState must be a supported state');

  for (const field of REQUIRED_TEXT) {
    if (typeof card[field] !== 'string' || card[field].trim() === '') {
      errors.push(`${field} must be a non-empty string`);
    }
  }

  if (typeof card.id === 'string' && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(card.id)) {
    errors.push('id must be a lowercase URL-safe slug');
  }
  if (typeof card.asAt === 'string' && !isCalendarDate(card.asAt)) {
    errors.push('asAt must be a real date in YYYY-MM-DD format');
  }
  if (typeof card.isFictionalSample !== 'boolean') errors.push('isFictionalSample must be boolean');
  if (card.publicationState === 'sample' && card.isFictionalSample !== true) {
    errors.push('sample records must be explicitly fictional');
  }
  if (['verified', 'published', 'corrected'].includes(card.publicationState)) {
    if (card.isFictionalSample) errors.push('fictional samples cannot be verified or published');
    if (!Array.isArray(card.sources) || card.sources.length === 0) {
      errors.push('verified and published cards require at least one source');
    }
  }
  if (!Array.isArray(card.sources)) {
    errors.push('sources must be an array');
  } else {
    for (const [index, source] of card.sources.entries()) {
      if (!source || typeof source !== 'object' || typeof source.title !== 'string' || !source.title.trim()) {
        errors.push(`sources[${index}].title must be a non-empty string`);
        continue;
      }
      try {
        const url = new URL(source.url);
        if (url.protocol !== 'https:' || !url.hostname) {
          errors.push(`sources[${index}].url must be an absolute https URL`);
        }
      } catch {
        errors.push(`sources[${index}].url must be an absolute https URL`);
      }
    }
  }

  if (errors.length) throw new Error(`Invalid card "${card.id || 'unknown'}": ${errors.join('; ')}.`);
  return card;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function cardUrl(card) {
  return `https://fifecic.github.io/RealityTest/cards/${encodeURIComponent(card.id)}/`;
}

function statusLabel(card) {
  return card.isFictionalSample ? 'Fictional format sample' : card.publicationState;
}

export function createShortSlides(card) {
  validateCardRecord(card);
  return [
    {
      label: 'The claim',
      title: 'What was said?',
      content: card.claim,
      note: card.claimSourceNote,
    },
    {
      label: 'The check',
      title: 'What would a fair test include?',
      content: card.directFacts,
      strengths: card.perspectiveStrengths,
      counterCase: card.counterCase,
    },
    {
      label: 'The result',
      title: 'What can we conclude?',
      content: card.verdict,
      note: card.limitations,
    },
  ];
}

function renderNavigation(prefix) {
  return `
  <a class="skip-link" href="#main-content">Skip to main content</a>
  <nav class="site-nav" aria-label="Main navigation">
    <div class="container nav-inner">
      <a class="brand" href="${prefix}index.html">Reality Test</a>
      <button class="hamburger" aria-expanded="false" aria-controls="mobile-menu" aria-label="Toggle menu">
        <span></span><span></span><span></span>
      </button>
      <ul class="nav-links">
        <li><a href="${prefix}index.html#about">About</a></li>
        <li><a href="${prefix}index.html#topics">Topics</a></li>
        <li><a href="${prefix}cards/index.html">Cards</a></li>
        <li><a href="${prefix}index.html#method">Method</a></li>
      </ul>
    </div>
    <div class="mobile-menu" id="mobile-menu" aria-hidden="true">
      <a href="${prefix}index.html#about">About</a>
      <a href="${prefix}index.html#topics">Topics</a>
      <a href="${prefix}cards/index.html">Cards</a>
      <a href="${prefix}index.html#method">Method</a>
    </div>
  </nav>`;
}

function renderPageHead({ title, description, canonical, prefix, article = false }) {
  return `<!DOCTYPE html>
<!-- Generated from content/cards/*.json; edit the record, not this page. -->
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="robots" content="noindex, nofollow">
  <meta name="theme-color" content="#0f1720">
  <meta property="og:type" content="${article ? 'article' : 'website'}">
  <meta property="og:site_name" content="Reality Test">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <link rel="canonical" href="${escapeHtml(canonical)}">
  <link rel="icon" href="${prefix}assets/favicon.svg" type="image/svg+xml">
  <title>${escapeHtml(title)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;600;700&family=Space+Grotesk:wght@500;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="${prefix}assets/style.css">
  <script>document.documentElement.classList.add('js-reveal');</script>
</head>`;
}

function renderCardTile(card) {
  return `<article class="card collection-card">
  <p class="eyebrow">${escapeHtml(card.collection)} · ${escapeHtml(statusLabel(card))}</p>
  <h3><a href="${escapeHtml(card.id)}/">${escapeHtml(card.title)}</a></h3>
  <p class="card-claim">${escapeHtml(card.claim)}</p>
  <p>${escapeHtml(card.verdict)}</p>
  <a class="btn btn-primary" href="${escapeHtml(card.id)}/">Open the card and full analysis</a>
</article>`;
}

/**
 * renderCardLibrary() — website card index in the card-publication pipeline.
 * BEFORE: card JSON records have passed validateCardRecord().
 * AFTER:  the generated index links to each stable, detailed card permalink.
 */
export function renderCardLibrary(cards) {
  if (!Array.isArray(cards)) throw new Error('Card library input must be an array.');
  cards.forEach(validateCardRecord);
  const canonical = 'https://fifecic.github.io/RealityTest/cards/';
  const description = 'Browse Reality Test cards. This preview contains clearly labelled fictional format samples only.';
  return `${renderPageHead({
    title: 'Card library — Reality Test',
    description,
    canonical,
    prefix: '../',
  })}
<body>
  <p class="preview-bar">PROTOTYPE — fictional format samples only. No real-world claim has been tested.</p>
  ${renderNavigation('../')}
  <main id="main-content" tabindex="-1">
    <section class="hero hero-topic">
      <div class="container">
        <p class="eyebrow">Reality Test · Card library</p>
        <h1>Claims, tested in context</h1>
        <p class="lead">Each card has a short, shareable version and a fuller page showing the reasoning, counter-case and source trail.</p>
        <p class="sample-warning" role="note">This preview uses invented content to demonstrate the format. It is not a factual finding.</p>
      </div>
    </section>
    <section class="section">
      <div class="container">
        <h2>Cards</h2>
        <div class="cards-2">${cards.map(renderCardTile).join('\n')}</div>
      </div>
    </section>
  </main>
  <footer class="site-footer"><div class="container footer-bottom"><p>Reality Test · Prototype preview · <a href="../index.html">Home</a></p></div></footer>
  <script type="module" src="../assets/script.js"></script>
</body>
</html>
`;
}

function renderSlide(slide, index) {
  const hidden = index === 0 ? '' : ' hidden';
  return `<article class="short-slide"${hidden} data-card-slide aria-label="Slide ${index + 1} of 3">
  <p class="eyebrow">Slide ${String(index + 1).padStart(2, '0')} · ${escapeHtml(slide.label)}</p>
  <h3>${escapeHtml(slide.title)}</h3>
  <p class="slide-main">${escapeHtml(slide.content)}</p>
  ${slide.strengths ? `<div class="slide-balance"><section><h4>What could support it</h4><p>${escapeHtml(slide.strengths)}</p></section><section><h4>What could change the picture</h4><p>${escapeHtml(slide.counterCase)}</p></section></div>` : ''}
  ${slide.note ? `<p class="meta-row">${escapeHtml(slide.note)}</p>` : ''}
  ${index === 2 ? '<a class="btn btn-primary" href="#full-analysis">Read the full card</a>' : ''}
</article>`;
}

function renderSourceList(card) {
  if (!card.sources.length) {
    return '<p>No sources are attached. This is a fictional example, not evidence.</p>';
  }
  return `<ol class="source-list">${card.sources.map((source) => `<li>
    <a href="${escapeHtml(source.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.title)}</a>
    ${source.publisher ? `<span> · ${escapeHtml(source.publisher)}</span>` : ''}
    ${source.tier ? `<span> · ${escapeHtml(source.tier)}</span>` : ''}
  </li>`).join('\n')}</ol>`;
}

/**
 * renderCardPage() — static permalink generation, after the card is validated.
 * BEFORE: one canonical JSON record supplies the claim, both perspectives and verdict.
 * AFTER:  the same fields appear in a short slide view and the full source page.
 */
export function renderCardPage(card) {
  validateCardRecord(card);
  const slides = createShortSlides(card);
  const canonical = cardUrl(card);
  const title = `${card.title} — Reality Test`;
  const description = `${card.verdict} ${statusLabel(card)}.`;
  return `${renderPageHead({
    title,
    description,
    canonical,
    prefix: '../../',
    article: true,
  })}
<body>
  <p class="preview-bar">PROTOTYPE — fictional format sample; not a factual finding. <a href="../../index.html#status">Build status</a></p>
  ${renderNavigation('../../')}
  <main id="main-content" tabindex="-1">
    <section class="hero hero-topic card-hero">
      <div class="container hero-grid">
        <div>
          <p class="eyebrow">${escapeHtml(card.collection)} · ${escapeHtml(card.type)}</p>
          <h1>${escapeHtml(card.title)}</h1>
          <p class="lead">${escapeHtml(card.claim)}</p>
          <p class="card-subject">Subject: ${escapeHtml(card.subject)}</p>
        </div>
        <aside class="hero-card">
          <p class="status-stamp">${escapeHtml(statusLabel(card))}</p>
          <h2>Verdict</h2>
          <p>${escapeHtml(card.verdict)}</p>
          <p><strong>As at:</strong> <time datetime="${escapeHtml(card.asAt)}">${escapeHtml(card.asAt)}</time></p>
        </aside>
      </div>
    </section>

    <section id="short-version" class="section section-alt">
      <div class="container">
        <div class="section-heading">
          <div><p class="eyebrow">Short version · three slides</p><h2>Swipe through the test</h2></div>
          <p class="meta-row">The slides and full analysis below use this same card record.</p>
        </div>
        <div class="carousel" data-card-carousel role="group" aria-roledescription="carousel" aria-label="Three-slide card summary" tabindex="0">
          <div class="slide-track">${slides.map(renderSlide).join('\n')}</div>
          <div class="carousel-controls">
            <button type="button" class="btn btn-outline-dark" data-slide-previous aria-label="Previous slide" disabled>Previous</button>
            <p class="slide-status" data-slide-status aria-live="polite">Slide 1 of ${slides.length}: ${escapeHtml(slides[0].label)}</p>
            <button type="button" class="btn btn-outline-dark" data-slide-next aria-label="Next slide">Next</button>
          </div>
          <div class="carousel-dots" aria-label="Choose a slide">
            ${slides.map((slide, index) => `<button type="button" class="slide-dot" data-slide-to="${index}" aria-label="Show slide ${index + 1}: ${escapeHtml(slide.label)}"${index === 0 ? ' aria-current="true"' : ''}></button>`).join('\n')}
          </div>
        </div>
      </div>
    </section>

    <section id="full-analysis" class="section">
      <div class="container detail-layout">
        <div>
          <p class="eyebrow">Full card · detailed view</p>
          <h2>What is behind the card?</h2>
          <p class="lead">${escapeHtml(card.claimSourceNote)}</p>
          <div class="analysis-sections">
            <section class="analysis-block"><p class="eyebrow">02 · The statement</p><h3>What was said</h3><blockquote>${escapeHtml(card.claim)}</blockquote><p>${escapeHtml(card.claimSourceNote)}</p></section>
            <section class="analysis-block"><p class="eyebrow">03 · Direct facts</p><h3>What the evidence says</h3><p>${escapeHtml(card.directFacts)}</p></section>
            <section class="analysis-block"><p class="eyebrow">04 · Wider reality</p><h3>What else matters</h3><p>${escapeHtml(card.widerContext)}</p></section>
            <section class="analysis-block"><p class="eyebrow">05 · Perspective strengths</p><h3>The strongest case for this view</h3><p>${escapeHtml(card.perspectiveStrengths)}</p></section>
            <section class="analysis-block"><p class="eyebrow">06 · Counter-case</p><h3>What could challenge it</h3><p>${escapeHtml(card.counterCase)}</p></section>
            <section class="analysis-block analysis-verdict"><p class="eyebrow">07 · Verdict</p><h3>${escapeHtml(card.verdict)}</h3><p>${escapeHtml(card.limitations)}</p></section>
            <section class="analysis-block" id="sources"><p class="eyebrow">08 · Sources</p><h3>Check the source trail</h3>${renderSourceList(card)}</section>
          </div>
        </div>
        <aside class="detail-aside">
          <h2>Card record</h2>
          <dl><div><dt>Card type</dt><dd>${escapeHtml(card.type)}</dd></div><div><dt>Subject</dt><dd>${escapeHtml(card.subject)}</dd></div><div><dt>Collection</dt><dd>${escapeHtml(card.collection)}</dd></div><div><dt>As at</dt><dd>${escapeHtml(card.asAt)}</dd></div><div><dt>State</dt><dd>${escapeHtml(statusLabel(card))}</dd></div></dl>
          <a class="btn btn-primary" href="${escapeHtml(canonical)}">Copyable card link</a>
          <p class="meta-row">This stable page is intended to be the source linked from any future social post.</p>
        </aside>
      </div>
    </section>
    <section class="section section-alt">
      <div class="container"><p class="sample-warning" role="note"><strong>Example only.</strong> ${escapeHtml(card.limitations)}</p><a class="back-link" href="../index.html">← Back to the card library</a></div>
    </section>
  </main>
  <footer class="site-footer"><div class="container footer-bottom"><p>Reality Test · Prototype preview · No factual finding is made on this page.</p></div></footer>
  <script type="module" src="../../assets/script.js"></script>
  <script type="module" src="../../assets/cards.js"></script>
</body>
</html>
`;
}
