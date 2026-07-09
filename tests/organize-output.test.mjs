import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { computeOrganizePlan, organizeOutput } from '../scripts/organize-output.mjs';
import fs from 'node:fs';
import os from 'node:os';

test('computeOrganizePlan moves <deck>.pptx and <deck>.pdf into presentation/pptx and presentation/pdf', () => {
  const plan = computeOrganizePlan({
    deckDir: '/root/presentation/decks/my-talk',
    deckName: 'my-talk',
    presentationRoot: '/root/presentation',
  });
  assert.deepEqual(plan.moves, [
    { from: path.join('/root/presentation/decks/my-talk', 'my-talk.pptx'), to: path.join('/root/presentation/pptx', 'my-talk.pptx') },
    { from: path.join('/root/presentation/decks/my-talk', 'my-talk.pdf'), to: path.join('/root/presentation/pdf', 'my-talk.pdf') },
  ]);
});

test('organizeOutput moves files that exist and skips ones that do not', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-organize-'));
  const deckDir = path.join(root, 'presentation', 'decks', 'my-talk');
  const presentationRoot = path.join(root, 'presentation');
  fs.mkdirSync(deckDir, { recursive: true });
  fs.writeFileSync(path.join(deckDir, 'my-talk.pptx'), 'fake pptx');

  const result = organizeOutput({ deckDir, deckName: 'my-talk', presentationRoot });

  assert.equal(fs.existsSync(path.join(presentationRoot, 'pptx', 'my-talk.pptx')), true);
  assert.equal(fs.existsSync(path.join(deckDir, 'my-talk.pptx')), false);
  assert.equal(result.moved.length, 1);
  assert.equal(result.skipped.length, 1);
  assert.match(result.skipped[0], /my-talk\.pdf/);
});
