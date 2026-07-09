export const LAYOUT_TYPES = [
  'cover', 'agenda', 'section', 'claim', 'two-column', 'figure',
  'figure-side', 'comparison', 'evidence-table', 'quote', 'takeaway',
  'video', 'references', 'backup',
];

export const CLAIM_EXEMPT_LAYOUTS = ['cover', 'agenda', 'section', 'references', 'backup'];
export const ENDING_LAYOUTS = ['takeaway', 'references'];
export const VIDEO_CAPABLE_LAYOUTS = ['video'];

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isStringArray(value) {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

export function validateOutline(outline) {
  const errors = [];

  if (!outline || typeof outline !== 'object') {
    return { valid: false, errors: ['outline must be a JSON object'] };
  }
  if (!outline.meta || typeof outline.meta !== 'object') {
    errors.push('outline.meta must be an object');
  } else if (!isNonEmptyString(outline.meta.title)) {
    errors.push('outline.meta.title must be a non-empty string');
  }
  if (!Array.isArray(outline.slides) || outline.slides.length === 0) {
    errors.push('outline.slides must be a non-empty array');
    return { valid: errors.length === 0, errors };
  }

  const seenIds = new Set();
  outline.slides.forEach((slide, index) => {
    const label = `slides[${index}]`;
    if (!slide || typeof slide !== 'object') {
      errors.push(`${label} must be an object`);
      return;
    }
    if (!isNonEmptyString(slide.slide_id)) {
      errors.push(`${label}.slide_id must be a non-empty string`);
    } else if (seenIds.has(slide.slide_id)) {
      errors.push(`${label}: duplicate slide_id "${slide.slide_id}"`);
    } else {
      seenIds.add(slide.slide_id);
    }
    if (!LAYOUT_TYPES.includes(slide.layout)) {
      errors.push(`${label}.layout "${slide.layout}" is not one of the ${LAYOUT_TYPES.length} known layout types`);
    }
    if (!isNonEmptyString(slide.title)) {
      errors.push(`${label}.title must be a non-empty string`);
    }
    if (slide.claim !== undefined && typeof slide.claim !== 'string') {
      errors.push(`${label}.claim must be a string`);
    }
    if (slide.evidence !== undefined && !isStringArray(slide.evidence)) {
      errors.push(`${label}.evidence must be an array of strings`);
    }
    if (slide.asset_refs !== undefined && !isStringArray(slide.asset_refs)) {
      errors.push(`${label}.asset_refs must be an array of strings`);
    }
    if (slide.notes !== undefined && typeof slide.notes !== 'string') {
      errors.push(`${label}.notes must be a string`);
    }
  });

  return { valid: errors.length === 0, errors };
}

export function buildOutlineSkeleton({ title, styleGuide = 'academic-minimal', theme = 'academic' }) {
  return {
    meta: { title, style_guide: styleGuide, theme },
    slides: [
      { slide_id: 's01', layout: 'cover', title, claim: '', evidence: [], asset_refs: [], notes: '' },
      { slide_id: 's02', layout: 'agenda', title: 'Agenda', claim: '', evidence: [], asset_refs: [], notes: '' },
    ],
  };
}
