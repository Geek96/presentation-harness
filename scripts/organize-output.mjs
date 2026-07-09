import fs from 'node:fs';
import path from 'node:path';
import { resolveDeckPaths } from './lib/deck-paths.mjs';
import { ensureDir } from './lib/fs-utils.mjs';

export function computeOrganizePlan({ deckDir, deckName, presentationRoot }) {
  return {
    moves: [
      { from: path.join(deckDir, `${deckName}.pptx`), to: path.join(presentationRoot, 'pptx', `${deckName}.pptx`) },
      { from: path.join(deckDir, `${deckName}.pdf`), to: path.join(presentationRoot, 'pdf', `${deckName}.pdf`) },
    ],
  };
}

export function organizeOutput({ deckDir, deckName, presentationRoot }) {
  const plan = computeOrganizePlan({ deckDir, deckName, presentationRoot });
  const moved = [];
  const skipped = [];

  for (const move of plan.moves) {
    if (!fs.existsSync(move.from)) {
      skipped.push(`${move.from} does not exist, nothing to move`);
      continue;
    }
    ensureDir(path.dirname(move.to));
    fs.renameSync(move.from, move.to);
    moved.push(move);
  }

  return { moved, skipped };
}

function main() {
  const deckDir = process.argv[2];
  if (!deckDir) {
    console.error('Usage: node scripts/organize-output.mjs <deck-dir>');
    process.exit(1);
  }
  const paths = resolveDeckPaths(deckDir);
  const presentationRoot = path.resolve(paths.root, '..', '..');
  const result = organizeOutput({ deckDir: paths.root, deckName: paths.deckName, presentationRoot });
  console.log(`Moved ${result.moved.length} file(s):`);
  for (const m of result.moved) console.log(`  ${m.from} -> ${m.to}`);
  for (const s of result.skipped) console.warn(`  SKIP: ${s}`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
