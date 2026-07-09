import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function run(scriptName, deckDir) {
  const scriptPath = path.join(__dirname, scriptName);
  console.log(`\n=== ${scriptName} ===`);
  const proc = spawnSync('node', [scriptPath, deckDir], { stdio: 'inherit' });
  return proc.status === 0;
}

function main() {
  const deckDir = process.argv[2];
  const skipExport = process.argv.includes('--skip-export');
  if (!deckDir) {
    console.error('Usage: node scripts/run-harness.mjs <deck-dir> [--skip-export]');
    process.exit(1);
  }

  const gates = ['check-structure.mjs', 'check-assets.mjs', 'check-aesthetics.mjs'];
  for (const gate of gates) {
    if (!run(gate, deckDir)) {
      console.error(`\nStopping: ${gate} failed.`);
      process.exit(1);
    }
  }

  if (skipExport) {
    console.log('\nSkipping export (--skip-export passed).');
    return;
  }

  if (!run('export-deck.mjs', deckDir)) {
    console.error('\nStopping: export-deck.mjs failed. Run "npm install" inside the deck directory if node_modules is missing.');
    process.exit(1);
  }
  run('organize-output.mjs', deckDir);
}

main();
