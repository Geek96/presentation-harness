const isDash = (line) => line.trim() === '---';

export function parseSlidesMarkdown(text) {
  const lines = text.split(/\r?\n/);
  let i = 0;
  let headmatter = '';

  if (lines[0] !== undefined && isDash(lines[0])) {
    i = 1;
    const start = i;
    while (i < lines.length && !isDash(lines[i])) i++;
    headmatter = lines.slice(start, i).join('\n');
    i++;
  }

  const slides = [];
  while (i < lines.length) {
    let frontmatter = '';
    if (isDash(lines[i])) {
      // A dash line either opens this slide's own frontmatter (immediately
      // followed by non-blank, non-dash content) or is a plain separator
      // (immediately followed by a blank line or EOF).
      const nextLine = lines[i + 1];
      const opensFrontmatter = nextLine !== undefined && nextLine.trim() !== '' && !isDash(nextLine);
      if (opensFrontmatter) {
        i++;
        const start = i;
        while (i < lines.length && !isDash(lines[i])) i++;
        frontmatter = lines.slice(start, i).join('\n');
        i++;
      } else {
        i++;
      }
    }
    const bodyStart = i;
    while (i < lines.length && !isDash(lines[i])) i++;
    const body = lines.slice(bodyStart, i).join('\n').trim();
    if (frontmatter || body) {
      slides.push({ frontmatter, body });
    }
  }

  return { headmatter, slides };
}

export function extractLayout(frontmatter) {
  const match = frontmatter.match(/^layout:\s*(.+)$/m);
  return match ? match[1].trim() : 'default';
}

export function countBullets(body) {
  return (body.match(/^[ \t]*[-*]\s+/gm) || []).length;
}

export function countTableRows(body) {
  const lines = body.split('\n');
  let rows = 0;
  for (const line of lines) {
    const trimmed = line.trim();
    if (/^\|.*\|$/.test(trimmed) && !/^\|(\s*:?-+:?\s*\|)+$/.test(trimmed)) rows++;
  }
  return rows > 0 ? rows - 1 : 0;
}

export function hasCaptionOrInterpretation(body) {
  const lines = body.split('\n').map((l) => l.trim()).filter(Boolean);
  return lines.some(
    (line) =>
      !line.startsWith('#') &&
      !line.startsWith('<') &&
      !line.startsWith('::') &&
      !line.startsWith('```') &&
      !line.startsWith('|') &&
      !line.startsWith('!['),
  );
}
