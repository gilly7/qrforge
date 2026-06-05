/** @typedef {{ id: string, name: string, category: string, design: object }} DesignTemplate */

/** @type {DesignTemplate[]} */
export const DESIGN_TEMPLATES = [
  {
    id: 'classic',
    name: 'Classic',
    category: 'General',
    design: { dotsType: 'square', cornersSquareType: 'square', cornersDotType: 'square', fg: '#0f172a', bg: '#ffffff' },
  },
  {
    id: 'rounded',
    name: 'Rounded Modern',
    category: 'Marketing',
    design: { dotsType: 'rounded', cornersSquareType: 'extra-rounded', cornersDotType: 'dot', fg: '#1e40af', bg: '#f8fafc' },
  },
  {
    id: 'premium',
    name: 'Premium Dark',
    category: 'Marketing',
    design: { dotsType: 'classy', cornersSquareType: 'dot', cornersDotType: 'dot', fg: '#f8fafc', bg: '#0f172a' },
  },
  {
    id: 'event',
    name: 'Event Badge',
    category: 'Events',
    design: { dotsType: 'dots', cornersSquareType: 'extra-rounded', cornersDotType: 'rounded', fg: '#7c3aed', bg: '#faf5ff', frameText: 'Scan to check in' },
  },
  {
    id: 'retail',
    name: 'Retail Product',
    category: 'Retail',
    design: { dotsType: 'square', cornersSquareType: 'square', cornersDotType: 'square', fg: '#059669', bg: '#ffffff', frameText: 'Scan for details' },
  },
  {
    id: 'inventory',
    name: 'Inventory Tag',
    category: 'Inventory',
    design: { dotsType: 'square', cornersSquareType: 'square', cornersDotType: 'square', fg: '#000000', bg: '#ffffff', highContrast: true },
  },
  {
    id: 'restaurant',
    name: 'Menu QR',
    category: 'Hospitality',
    design: { dotsType: 'rounded', cornersSquareType: 'rounded', cornersDotType: 'rounded', fg: '#b45309', bg: '#fffbeb', frameText: 'View menu' },
  },
  {
    id: 'social',
    name: 'Social CTA',
    category: 'Marketing',
    design: { dotsType: 'classy-rounded', cornersSquareType: 'extra-rounded', cornersDotType: 'dot', fg: '#db2777', bg: '#fdf2f8', frameText: 'Follow us' },
  },
];

export function getTemplate(id) {
  return DESIGN_TEMPLATES.find((t) => t.id === id);
}
