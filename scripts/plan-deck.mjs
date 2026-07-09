import fs from 'node:fs';
import { resolveDeckPaths } from './lib/deck-paths.mjs';
import { readTextIfExists, readJsonIfExists, writeJson } from './lib/fs-utils.mjs';
import { parseBrief } from './lib/brief-parser.mjs';
import { validateOutline, buildOutlineSkeleton } from './lib/outline-schema.mjs';

export function planDeck(deckDir) {
  const paths = resolveDeckPaths(deckDir);

  if (!fs.existsSync(paths.outlinePath)) {
    const briefText = readTextIfExists(paths.briefPath) || '';
    const fields = parseBrief(briefText);
    const title = fields.title || paths.deckName;
    const styleGuide = fields['style-guide'] || 'academic-minimal';
    const outline = buildOutlineSkeleton({ title, styleGuide });
    writeJson(paths.outlinePath, outline);
    return { action: 'scaffolded', valid: true, errors: [], outlinePath: paths.outlinePath };
  }

  const outline = readJsonIfExists(paths.outlinePath);
  const { valid, errors } = validateOutline(outline);
  return { action: 'validated', valid, errors, outlinePath: paths.outlinePath };
}

function main() {
  const deckDir = process.argv[2];
  if (!deckDir) {
    console.error('Usage: node scripts/plan-deck.mjs <deck-dir>');
    process.exit(1);
  }
  const result = planDeck(deckDir);
  if (result.action === 'scaffolded') {
    console.log(`Scaffolded ${result.outlinePath}. Fill in the remaining slides before running check-structure.`);
    return;
  }
  if (result.valid) {
    console.log(`${result.outlinePath} is a valid outline.`);
  } else {
    console.error(`${result.outlinePath} is invalid:`);
    for (const err of result.errors) console.error(`  - ${err}`);
    process.exit(1);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
