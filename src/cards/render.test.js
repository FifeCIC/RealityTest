import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import {
  createShortSlides,
  renderCardLibrary,
  renderCardPage,
  validateCardRecord,
} from './render.js';

const card = JSON.parse(
  await readFile(new URL('../../content/cards/example-household-savings.json', import.meta.url), 'utf8'),
);

test('sample card satisfies the card record contract', () => {
  assert.equal(validateCardRecord(card), card);
});

test('short slides derive the claim, evidence and both sides from the card record', () => {
  const slides = createShortSlides(card);

  assert.equal(slides.length, 3);
  assert.equal(slides[0].content, card.claim);
  assert.equal(slides[1].content, card.directFacts);
  assert.equal(slides[1].strengths, card.perspectiveStrengths);
  assert.equal(slides[1].counterCase, card.counterCase);
  assert.equal(slides[2].content, card.verdict);
});

test('a verified or published card cannot pass without evidence sources', () => {
  assert.throws(
    () => validateCardRecord({ ...card, publicationState: 'published', isFictionalSample: false }),
    /require at least one source/,
  );
});

test('card sources reject non-HTTPS links', () => {
  assert.throws(
    () => validateCardRecord({
      ...card,
      sources: [{ title: 'Untrusted source', url: 'javascript:alert(1)' }],
    }),
    /absolute https URL/,
  );
});

test('card records reject impossible dates and malformed source URLs', () => {
  assert.throws(() => validateCardRecord({ ...card, asAt: '2026-02-31' }), /real date/);
  assert.throws(
    () => validateCardRecord({
      ...card,
      sources: [{ title: 'Broken link', url: 'https://' }],
    }),
    /absolute https URL/,
  );
});

test('card library links to a stable, detailed permalink and labels sample content', () => {
  const html = renderCardLibrary([card]);

  assert.match(html, /href="example-household-savings\//);
  assert.match(html, /fictional format samples only/i);
  assert.match(html, /noindex, nofollow/);
});

test('card permalink contains the full analysis and the three-slide carousel', () => {
  const html = renderCardPage(card);

  assert.match(html, /Three-slide card summary/);
  assert.match(html, /Slide 1 of 3/);
  assert.match(html, /What the evidence says/);
  assert.match(html, /The strongest case for this view/);
  assert.match(html, /What could challenge it/);
  assert.match(html, /Check the source trail/);
  assert.match(html, /rel="canonical"/);
  assert.match(html, /assets\/favicon\.svg/);
  assert.match(html, /noindex, nofollow/);
});

test('card copy is HTML escaped before it reaches a page', () => {
  const html = renderCardPage({ ...card, title: '<script>alert(1)</script>' });

  assert.doesNotMatch(html, /<h1><script>/);
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
});
