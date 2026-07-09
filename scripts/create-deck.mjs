import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ensureDir, readTextIfExists } from './lib/fs-utils.mjs';
import { resolveDeckPaths } from './lib/deck-paths.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEMPLATE_DIR = path.join(__dirname, '..', 'templates', 'deck');

function writeIfAbsent(filePath, contents) {
  if (fs.existsSync(filePath)) return false;
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, contents, 'utf8');
  return true;
}

export function createDeck(deckDir) {
  const paths = resolveDeckPaths(deckDir);
  ensureDir(paths.root);
  ensureDir(paths.assetsImagesDir);
  ensureDir(paths.assetsVideosDir);
  ensureDir(paths.reportsDir);

  writeIfAbsent(path.join(paths.assetsImagesDir, '.gitkeep'), '');
  writeIfAbsent(path.join(paths.assetsVideosDir, '.gitkeep'), '');

  writeIfAbsent(paths.briefPath, readTextIfExists(path.join(TEMPLATE_DIR, 'brief.md')));
  writeIfAbsent(paths.sourcePath, readTextIfExists(path.join(TEMPLATE_DIR, 'source.md')));
  writeIfAbsent(paths.assetGuidePath, readTextIfExists(path.join(TEMPLATE_DIR, 'asset-guide.md')));

  const slidesTemplate = readTextIfExists(path.join(TEMPLATE_DIR, 'slides.md'));
  writeIfAbsent(paths.slidesPath, slidesTemplate.replaceAll('__TITLE__', paths.deckName));

  const pkgTemplate = readTextIfExists(path.join(TEMPLATE_DIR, 'package.json'));
  writeIfAbsent(paths.packageJsonPath, pkgTemplate.replaceAll('__DECK_NAME__', paths.deckName));

  if (!fs.existsSync(paths.publicDir)) {
    fs.symlinkSync(paths.assetsDir, paths.publicDir, 'dir');
  }

  return paths;
}

function main() {
  const deckDir = process.argv[2];
  if (!deckDir) {
    console.error('Usage: node scripts/create-deck.mjs <deck-dir>');
    process.exit(1);
  }
  const paths = createDeck(deckDir);
  console.log(`Scaffolded deck at ${paths.root}`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
