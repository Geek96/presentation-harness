export function loadStyleGuide(text) {
  const titleStyleMatch = text.match(/^Title Style:\s*(.+)$/m);
  const titleStyle = titleStyleMatch ? titleStyleMatch[1].trim() : 'neutral';
  return {
    titleStyle,
    avoidList: extractBulletSection(text, 'Avoid List'),
  };
}

function extractBulletSection(text, headingName) {
  const headingRe = new RegExp(`^##\\s+${headingName}\\s*$`, 'm');
  const match = headingRe.exec(text);
  if (!match) return [];
  const rest = text.slice(match.index + match[0].length);
  const nextHeadingIndex = rest.search(/^##\s+/m);
  const section = nextHeadingIndex === -1 ? rest : rest.slice(0, nextHeadingIndex);
  return section
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.startsWith('- '))
    .map((line) => line.slice(2).trim());
}
