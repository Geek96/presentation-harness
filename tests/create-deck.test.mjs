import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createDeck } from '../scripts/create-deck.mjs';

function tmpDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'harness-create-deck-'));
}

test('createDeck scaffolds all deck files with the deck name substituted', () => {
  const dir = tmpDir();
  const deckDir = path.join(dir, 'my-talk');
  createDeck(deckDir);

  assert.equal(fs.existsSync(path.join(deckDir, 'brief.md')), true);
  assert.equal(fs.existsSync(path.join(deckDir, 'source.md')), true);
  assert.equal(fs.existsSync(path.join(deckDir, 'asset-guide.md')), true);
  assert.equal(fs.existsSync(path.join(deckDir, 'slides.md')), true);
  assert.equal(fs.existsSync(path.join(deckDir, 'assets', 'images')), true);
  assert.equal(fs.existsSync(path.join(deckDir, 'assets', 'videos')), true);
  assert.equal(fs.existsSync(path.join(deckDir, 'reports')), true);

  const pkg = JSON.parse(fs.readFileSync(path.join(deckDir, 'package.json'), 'utf8'));
  assert.equal(pkg.name, 'my-talk');
  assert.equal(pkg.dependencies['slidev-theme-academic'], '^2.1.0');

  const slides = fs.readFileSync(path.join(deckDir, 'slides.md'), 'utf8');
  assert.match(slides, /title: "my-talk"/);
});

test('createDeck symlinks public -> assets so Slidev can serve local files', () => {
  const dir = tmpDir();
  const deckDir = path.join(dir, 'my-talk');
  createDeck(deckDir);

  const publicPath = path.join(deckDir, 'public');
  assert.equal(fs.lstatSync(publicPath).isSymbolicLink(), true);
  assert.equal(fs.realpathSync(publicPath), fs.realpathSync(path.join(deckDir, 'assets')));
});

test('createDeck is idempotent: running twice does not throw or clobber edits', () => {
  const dir = tmpDir();
  const deckDir = path.join(dir, 'my-talk');
  createDeck(deckDir);
  fs.writeFileSync(path.join(deckDir, 'brief.md'), '# edited by user\n');
  createDeck(deckDir);
  assert.equal(fs.readFileSync(path.join(deckDir, 'brief.md'), 'utf8'), '# edited by user\n');
});
