import { resolveDeckPaths } from './lib/deck-paths.mjs';
import { readTextIfExists, readJsonIfExists, writeJson } from './lib/fs-utils.mjs';
import { parseAssetGuide } from './lib/asset-guide.mjs';
import { loadStyleGuide } from './lib/style-guide-loader.mjs';
import {
  parseSlidesMarkdown,
  extractLayout,
  countBullets,
  countTableRows,
  hasCaptionOrInterpretation,
} from './lib/slides-parser.mjs';

const MAX_BULLETS = 6;
const MAX_TABLE_ROWS = 8;
const MAX_CONSECUTIVE_DENSE = 2;
const CAPTION_REQUIRED_LAYOUTS = ['figure', 'figure-side', 'video'];
const EVIDENCE_LAYOUTS = ['evidence-table', 'comparison'];

function isDense(bullets, tableRows) {
  return bullets > 4 || tableRows > 4;
}

export function runAestheticsChecks({ slides, styleGuide, assetGuideEntries }) {
  const errors = [];
  const decorativePaths = new Set(
    assetGuideEntries.filter((e) => /decorative/i.test(e.guidance)).map((e) => e.path),
  );

  const densities = slides.map((slide, index) => {
    const layout = extractLayout(slide.frontmatter);
    const bullets = countBullets(slide.body);
    const tableRows = countTableRows(slide.body);
    const label = `slide[${index}] (layout "${layout}")`;

    if (bullets > MAX_BULLETS) {
      errors.push(`${label} has ${bullets} bullets, over the limit of ${MAX_BULLETS}`);
    }
    if (tableRows > MAX_TABLE_ROWS) {
      errors.push(`${label} has a table with ${tableRows} data rows, over the limit of ${MAX_TABLE_ROWS}`);
    }
    for (const phrase of styleGuide.avoidList) {
      if (slide.body.toLowerCase().includes(phrase.toLowerCase())) {
        errors.push(`${label} uses an avoid-list phrase: "${phrase}"`);
      }
    }
    if (CAPTION_REQUIRED_LAYOUTS.includes(layout) && !hasCaptionOrInterpretation(slide.body)) {
      errors.push(`${label} has no caption or interpretation text`);
    }
    if (EVIDENCE_LAYOUTS.includes(layout)) {
      for (const decorativePath of decorativePaths) {
        const slidevFragment = decorativePath.replace(/^assets\//, '');
        if (slide.body.includes(slidevFragment)) {
          errors.push(`${label} uses "${decorativePath}", which asset-guide.md marks decorative, as evidence`);
        }
      }
    }

    return { dense: isDense(bullets, tableRows) };
  });

  let run = 0;
  for (let i = 0; i < densities.length; i++) {
    run = densities[i].dense ? run + 1 : 0;
    if (run > MAX_CONSECUTIVE_DENSE) {
      errors.push(`${run} consecutive dense slides ending at slide[${i}] (limit is ${MAX_CONSECUTIVE_DENSE})`);
    }
  }

  return { errors };
}

function main() {
  const deckDir = process.argv[2];
  if (!deckDir) {
    console.error('Usage: node scripts/check-aesthetics.mjs <deck-dir>');
    process.exit(1);
  }
  const paths = resolveDeckPaths(deckDir);
  const slidesText = readTextIfExists(paths.slidesPath);
  if (!slidesText) {
    console.error(`No slides.md found at ${paths.slidesPath}.`);
    process.exit(1);
  }
  const outline = readJsonIfExists(paths.outlinePath) || { meta: {} };
  const styleGuideName = outline.meta.style_guide || 'academic-minimal';
  const styleGuideText = readTextIfExists(`style-guides/${styleGuideName}.md`) || '';
  const styleGuide = loadStyleGuide(styleGuideText);
  const assetGuideEntries = parseAssetGuide(readTextIfExists(paths.assetGuidePath) || '');
  const { slides } = parseSlidesMarkdown(slidesText);

  const { errors } = runAestheticsChecks({ slides, styleGuide, assetGuideEntries });
  const report = {
    gate: 'aesthetics',
    passed: errors.length === 0,
    errors,
    checkedAt: new Date().toISOString(),
  };
  writeJson(paths.aestheticsReportPath, report);
  console.log(`Aesthetic gate: ${report.passed ? 'PASS' : 'FAIL'} (${errors.length} errors)`);
  for (const e of errors) console.error(`  ERROR: ${e}`);
  process.exit(report.passed ? 0 : 1);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
