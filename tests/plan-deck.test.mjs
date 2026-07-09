import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createDeck } from '../scripts/create-deck.mjs';
import { planDeck } from '../scripts/plan-deck.mjs';
import { resolveDeckPaths } from '../scripts/lib/deck-paths.mjs';

function tmpDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'harness-plan-deck-'));
}

test('planDeck scaffolds outline.json from brief.md title when missing', () => {
  const deckDir = path.join(tmpDir(), 'my-talk');
  createDeck(deckDir);
  fs.writeFileSync(
    path.join(deckDir, 'brief.md'),
    '# Brief\n\n- **Title:** My Talk\n- **Style guide:** academic-minimal\n',
  );

  const result = planDeck(deckDir);
  assert.equal(result.action, 'scaffolded');

  const outline = JSON.parse(fs.readFileSync(resolveDeckPaths(deckDir).outlinePath, 'utf8'));
  assert.equal(outline.meta.title, 'My Talk');
  assert.equal(outline.slides[0].layout, 'cover');
});

test('planDeck validates an existing outline.json and reports errors without overwriting it', () => {
  const deckDir = path.join(tmpDir(), 'my-talk');
  createDeck(deckDir);
  const paths = resolveDeckPaths(deckDir);
  fs.writeFileSync(paths.outlinePath, JSON.stringify({ meta: {}, slides: [] }));

  const result = planDeck(deckDir);
  assert.equal(result.action, 'validated');
  assert.equal(result.valid, false);
  assert.ok(result.errors.length > 0);

  const stillThere = fs.readFileSync(paths.outlinePath, 'utf8');
  assert.equal(stillThere, JSON.stringify({ meta: {}, slides: [] }));
});

test('planDeck reports valid=true for a well-formed outline.json', () => {
  const deckDir = path.join(tmpDir(), 'my-talk');
  createDeck(deckDir);
  const paths = resolveDeckPaths(deckDir);
  fs.writeFileSync(
    paths.outlinePath,
    JSON.stringify({
      meta: { title: 'T' },
      slides: [{ slide_id: 's01', layout: 'cover', title: 'T' }],
    }),
  );

  const result = planDeck(deckDir);
  assert.equal(result.valid, true);
});
