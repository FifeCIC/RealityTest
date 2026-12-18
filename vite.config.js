import { readFile } from 'node:fs/promises';
import { defineConfig } from 'vite';

const pages = [
  'index.html',
  'topics/factor-deck.html',
  'topics/spectrum.html',
  'topics/gb-news.html',
  'topics/drug-deaths.html',
  'topics/face-value.html',
  'topics/veterans-asylum-funding.html',
  'topics/national-debate.html',
  'cards/index.html',
  'cards/example-household-savings/index.html',
];

function preservePagesControlFiles() {
  return {
    name: 'preserve-pages-control-files',
    async generateBundle() {
      for (const fileName of ['.nojekyll', 'robots.txt']) {
        this.emitFile({
          type: 'asset',
          fileName,
          source: await readFile(fileName),
        });
      }
    },
  };
}

export default defineConfig({
  base: '/RealityTest/',
  plugins: [preservePagesControlFiles()],
  build: {
    rollupOptions: {
      input: pages,
    },
  },
});
