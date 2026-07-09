export function parseBrief(text) {
  const fields = {};
  const lineRe = /^-\s*\*\*([^*]+):\*\*\s*(.+)$/gm;
  let match;
  while ((match = lineRe.exec(text)) !== null) {
    const key = match[1].trim().toLowerCase().replace(/\s+/g, '-');
    fields[key] = match[2].trim();
  }
  return fields;
}

export function getTargetSlideCount(fields) {
  const raw = fields['target-slide-count'];
  if (!raw) return null;
  const match = raw.match(/\d+/);
  return match ? parseInt(match[0], 10) : null;
}
