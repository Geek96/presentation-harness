import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { resolveDeckPaths } from './lib/deck-paths.mjs';
import { writeJson } from './lib/fs-utils.mjs';

export function buildExportPlan(deckName) {
  return [
    { format: 'pptx', args: ['export', '--format', 'pptx', '--output', `${deckName}.pptx`], outputFile: `${deckName}.pptx` },
    { format: 'pdf', args: ['export', '--format', 'pdf', '--output', `${deckName}.pdf`], outputFile: `${deckName}.pdf` },
  ];
}

export function runExport(deckDir) {
  const paths = resolveDeckPaths(deckDir);
  if (!fs.existsSync(path.join(paths.root, 'node_modules'))) {
    return {
      passed: false,
      results: [],
      errorMessage: `${paths.root}/node_modules is missing. Run "npm install" inside the deck directory before exporting.`,
    };
  }

  const plan = buildExportPlan(paths.deckName);
  const results = plan.map((entry) => {
    const proc = spawnSync('npx', ['@slidev/cli', ...entry.args], { cwd: paths.root, encoding: 'utf8' });
    const outputExists = fs.existsSync(path.join(paths.root, entry.outputFile));
    return {
      format: entry.format,
      ok: proc.status === 0 && outputExists,
      exitCode: proc.status,
      outputFile: entry.outputFile,
      stderrTail: (proc.stderr || '').slice(-2000),
    };
  });

  return { passed: results.every((r) => r.ok), results };
}

function main() {
  const deckDir = process.argv[2];
  if (!deckDir) {
    console.error('Usage: node scripts/export-deck.mjs <deck-dir>');
    process.exit(1);
  }
  const paths = resolveDeckPaths(deckDir);
  const outcome = runExport(deckDir);
  const report = {
    gate: 'export',
    passed: outcome.passed,
    results: outcome.results,
    errorMessage: outcome.errorMessage || null,
    checkedAt: new Date().toISOString(),
  };
  writeJson(paths.exportReportPath, report);
  console.log(`Export gate: ${report.passed ? 'PASS' : 'FAIL'}`);
  if (report.errorMessage) console.error(`  ${report.errorMessage}`);
  for (const r of report.results) {
    console.log(`  ${r.format}: ${r.ok ? 'ok' : 'FAILED'} (${r.outputFile})`);
    if (!r.ok) console.error(r.stderrTail);
  }
  process.exit(report.passed ? 0 : 1);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
