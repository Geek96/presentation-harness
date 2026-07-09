import { resolveDeckPaths } from './lib/deck-paths.mjs';
import { readTextIfExists, readJsonIfExists, writeJson } from './lib/fs-utils.mjs';
import { parseBrief, getTargetSlideCount } from './lib/brief-parser.mjs';
import { loadStyleGuide } from './lib/style-guide-loader.mjs';
import { CLAIM_EXEMPT_LAYOUTS, ENDING_LAYOUTS } from './lib/outline-schema.mjs';

export function runStructureChecks(outline, briefFields, styleGuide) {
  const errors = [];
  const warnings = [];
  const slides = outline.slides;

  if (slides[0].layout !== 'cover') {
    errors.push(`first slide (${slides[0].slide_id}) must have layout "cover", found "${slides[0].layout}"`);
  }

  const nonBackup = slides.filter((s) => s.layout !== 'backup');
  const lastNonBackup = nonBackup[nonBackup.length - 1];
  if (!lastNonBackup || !ENDING_LAYOUTS.includes(lastNonBackup.layout)) {
    errors.push(
      `deck must end with one of [${ENDING_LAYOUTS.join(', ')}] before any backup slides, found "${lastNonBackup ? lastNonBackup.layout : 'none'}"`,
    );
  }

  for (const slide of slides) {
    if (CLAIM_EXEMPT_LAYOUTS.includes(slide.layout)) continue;
    if (!slide.claim || !slide.claim.trim()) {
      errors.push(`${slide.slide_id} (layout "${slide.layout}") has no claim`);
    }
  }

  for (let i = 1; i < slides.length; i++) {
    if (slides[i].layout === 'section' && slides[i - 1].layout === 'section') {
      warnings.push(`${slides[i - 1].slide_id} and ${slides[i].slide_id} are consecutive section dividers`);
    }
  }

  const target = getTargetSlideCount(briefFields);
  if (target !== null) {
    const low = Math.floor(target * 0.7);
    const high = Math.ceil(target * 1.3);
    if (slides.length < low || slides.length > high) {
      warnings.push(`slide count (${slides.length}) is outside the brief's reasonable range [${low}, ${high}] for a target of ${target}`);
    }
  }

  if (styleGuide.titleStyle === 'conclusion-style') {
    for (const slide of slides) {
      if (CLAIM_EXEMPT_LAYOUTS.includes(slide.layout)) continue;
      const wordCount = slide.title.trim().split(/\s+/).length;
      if (wordCount < 4) {
        warnings.push(`${slide.slide_id} title "${slide.title}" reads like a topic label, not a conclusion sentence (style guide requires conclusion-style titles)`);
      }
    }
  }

  return { errors, warnings };
}

function main() {
  const deckDir = process.argv[2];
  if (!deckDir) {
    console.error('Usage: node scripts/check-structure.mjs <deck-dir>');
    process.exit(1);
  }
  const paths = resolveDeckPaths(deckDir);
  const outline = readJsonIfExists(paths.outlinePath);
  if (!outline) {
    console.error(`No outline.json found at ${paths.outlinePath}. Run plan-deck.mjs first.`);
    process.exit(1);
  }
  const briefFields = parseBrief(readTextIfExists(paths.briefPath) || '');
  const styleGuidePath = `style-guides/${outline.meta.style_guide || 'academic-minimal'}.md`;
  const styleGuideText = readTextIfExists(styleGuidePath) || '';
  const styleGuide = loadStyleGuide(styleGuideText);

  const { errors, warnings } = runStructureChecks(outline, briefFields, styleGuide);
  const report = {
    gate: 'structure',
    passed: errors.length === 0,
    errors,
    warnings,
    checkedAt: new Date().toISOString(),
  };
  writeJson(paths.structureReportPath, report);
  console.log(`Structure gate: ${report.passed ? 'PASS' : 'FAIL'} (${errors.length} errors, ${warnings.length} warnings)`);
  for (const e of errors) console.error(`  ERROR: ${e}`);
  for (const w of warnings) console.warn(`  WARN:  ${w}`);
  process.exit(report.passed ? 0 : 1);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
