import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderCardLibrary, renderCardPage, validateCardRecord } from '../src/cards/render.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cardDirectory = join(root, 'content', 'cards');
const outputDirectory = join(root, 'cards');

/**
 * generateCardPages() — turns validated card records into static website pages.
 * BEFORE: editorially prepared JSON records live in content/cards/.
 * AFTER:  Vite and the local WAMP site can serve the index and individual permalinks.
 */
async function generateCardPages() {
  const files = (await readdir(cardDirectory)).filter((file) => file.endsWith('.json')).sort();
  if (files.length === 0) throw new Error('No card records found in content/cards/.');

  const cards = [];
  const ids = new Set();
  for (const file of files) {
    const record = JSON.parse(await readFile(join(cardDirectory, file), 'utf8'));
    validateCardRecord(record);
    if (file !== `${record.id}.json`) {
      throw new Error(`Card file "${file}" must match its record id "${record.id}".`);
    }
    if (ids.has(record.id)) throw new Error(`Duplicate card id "${record.id}".`);
    ids.add(record.id);
    cards.push(record);
  }

  await mkdir(outputDirectory, { recursive: true });
  await writeFile(join(outputDirectory, 'index.html'), renderCardLibrary(cards), 'utf8');
  for (const card of cards) {
    const directory = join(outputDirectory, card.id);
    await mkdir(directory, { recursive: true });
    await writeFile(join(directory, 'index.html'), renderCardPage(card), 'utf8');
  }

  console.log(`Generated ${cards.length} card library page and ${cards.length} permalink page(s).`);
}

await generateCardPages();
