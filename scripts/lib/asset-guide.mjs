import { LAYOUT_TYPES } from './outline-schema.mjs';

const ENTRY_START_RE = /^-\s*`([^`]+)`\s*$/;
const NEGATION_RE = /\b(do not|don't|never|avoid|not)\b/i;

export function parseAssetGuide(text) {
  const lines = text.split('\n');
  const rawEntries = [];
  let current = null;

  for (const line of lines) {
    const startMatch = line.match(ENTRY_START_RE);
    if (startMatch) {
      current = { path: startMatch[1].trim(), notes: [] };
      rawEntries.push(current);
      continue;
    }
    if (current && /^\s+\S/.test(line)) {
      current.notes.push(line.trim());
    } else if (/^-\s/.test(line)) {
      current = null;
    }
  }

  return rawEntries.map((entry) => {
    const guidance = entry.notes.join(' ');
    return {
      path: entry.path,
      guidance,
      avoidsLayouts: findAvoidedLayouts(guidance),
    };
  });
}

function findAvoidedLayouts(guidanceText) {
  const sentences = guidanceText.split(/(?<=[.!?])\s+/);
  const avoided = new Set();
  for (const sentence of sentences) {
    if (!NEGATION_RE.test(sentence)) continue;
    for (const layout of LAYOUT_TYPES) {
      const keyword = layout.replace(/-/g, '[\\s-]?');
      const re = new RegExp(`\\b${keyword}\\b`, 'i');
      if (re.test(sentence)) avoided.add(layout);
    }
  }
  return Array.from(avoided);
}

export function toSlidevPublicPath(assetRef) {
  const normalized = assetRef.replace(/^\.\//, '').replace(/^assets\//, '');
  return `/${normalized}`;
}
