import { resolveDeckPaths } from './lib/deck-paths.mjs';
import { readTextIfExists, readJsonIfExists, writeJson, listFilesRecursive } from './lib/fs-utils.mjs';
import { parseAssetGuide, toSlidevPublicPath } from './lib/asset-guide.mjs';
import { VIDEO_CAPABLE_LAYOUTS } from './lib/outline-schema.mjs';

const VIDEO_EXT_RE = /\.(mp4|webm|mov)$/i;

function stripAssetsPrefix(assetRef) {
  return assetRef.replace(/^assets\//, '');
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
}

function containsSlidevPath(slidesText, slidevPath) {
  // Plain substring matching would treat "/images/a.png" as present inside
  // the WRONG "./assets/images/a.png" (relative path), since the latter
  // contains the former as a substring. Require the path to sit at a real
  // boundary (quote, paren, backtick, whitespace, or string start/end) so a
  // relative-path mistake is not silently accepted as compatible.
  const boundary = '(?:^|[\\s"\'(`])';
  const endBoundary = '(?:[\\s"\')`]|$)';
  const re = new RegExp(`${boundary}${escapeRegExp(slidevPath)}${endBoundary}`);
  return re.test(slidesText);
}

export function runAssetChecks({ outline, assetGuideEntries, assetFiles, slidesText }) {
  const errors = [];
  const referencedPaths = new Set();

  for (const slide of outline.slides) {
    for (const ref of slide.asset_refs || []) {
      referencedPaths.add(ref);
      const relative = stripAssetsPrefix(ref);
      if (!assetFiles.includes(relative)) {
        errors.push(`${slide.slide_id}: asset_ref "${ref}" does not exist under assets/`);
        continue;
      }
      const guideEntry = assetGuideEntries.find((e) => e.path === ref);
      if (guideEntry && guideEntry.avoidsLayouts.includes(slide.layout)) {
        errors.push(`${slide.slide_id}: asset "${ref}" is used on layout "${slide.layout}", which asset-guide.md explicitly avoided`);
      }
      if (VIDEO_EXT_RE.test(ref) && !VIDEO_CAPABLE_LAYOUTS.includes(slide.layout)) {
        errors.push(`${slide.slide_id}: video asset "${ref}" is used on layout "${slide.layout}", which does not support video`);
      }
      const slidevPath = toSlidevPublicPath(ref);
      if (!containsSlidevPath(slidesText, slidevPath)) {
        errors.push(`${slide.slide_id}: slides.md does not reference "${ref}" via the Slidev-compatible path "${slidevPath}"`);
      }
    }
  }

  const unused = assetFiles.filter((file) => {
    const assetRef = `assets/${file}`;
    const isReferenced = referencedPaths.has(assetRef);
    const hasGuideEntry = assetGuideEntries.some((e) => e.path === assetRef);
    return !isReferenced && !hasGuideEntry;
  });

  return { errors, unused };
}

function main() {
  const deckDir = process.argv[2];
  if (!deckDir) {
    console.error('Usage: node scripts/check-assets.mjs <deck-dir>');
    process.exit(1);
  }
  const paths = resolveDeckPaths(deckDir);
  const outline = readJsonIfExists(paths.outlinePath);
  if (!outline) {
    console.error(`No outline.json found at ${paths.outlinePath}. Run plan-deck.mjs first.`);
    process.exit(1);
  }
  const assetGuideEntries = parseAssetGuide(readTextIfExists(paths.assetGuidePath) || '');
  const assetFiles = listFilesRecursive(paths.assetsDir).filter((f) => f !== '.gitkeep' && !f.endsWith('/.gitkeep'));
  const slidesText = readTextIfExists(paths.slidesPath) || '';

  const { errors, unused } = runAssetChecks({ outline, assetGuideEntries, assetFiles, slidesText });
  const report = {
    gate: 'assets',
    passed: errors.length === 0,
    errors,
    unused,
    checkedAt: new Date().toISOString(),
  };
  writeJson(paths.assetReportPath, report);
  console.log(`Asset gate: ${report.passed ? 'PASS' : 'FAIL'} (${errors.length} errors, ${unused.length} unused assets reported)`);
  for (const e of errors) console.error(`  ERROR: ${e}`);
  for (const u of unused) console.warn(`  UNUSED: assets/${u}`);
  process.exit(report.passed ? 0 : 1);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
