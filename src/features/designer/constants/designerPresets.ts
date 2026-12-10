export const QUICK_SWATCHES = [
  '#0F172A',
  '#FFFFFF',
  '#4338CA',
  '#7C3AED',
  '#0D9488',
  '#059669',
  '#DC2626',
  '#D97706',
  '#2563EB',
  '#EC4899',
  '#E2E8F0',
  '#FEF3C7',
] as const;

export const FONT_FAMILIES = [
  { label: 'Inter (Modern)', value: 'Inter, Arial, sans-serif' },
  { label: 'Georgia (Classic)', value: 'Georgia, serif' },
  { label: 'Verdana (Clean)', value: 'Verdana, sans-serif' },
  { label: 'Courier (Mono)', value: 'Courier New, monospace' },
  { label: 'Trebuchet (Bold)', value: 'Trebuchet MS, sans-serif' },
] as const;

export interface CardThemePreset {
  name: string;
  bg: string;
  from: string;
  to: string;
  accent: string;
  grad: boolean;
}

export const CARD_THEMES: CardThemePreset[] = [
  {
    name: 'Royal Indigo',
    bg: '#FFFFFF',
    from: '#FFFFFF',
    to: '#EEF2FF',
    accent: '#4338CA',
    grad: true,
  },
  {
    name: 'Emerald Campus',
    bg: '#FFFFFF',
    from: '#ECFDF5',
    to: '#FFFFFF',
    accent: '#059669',
    grad: true,
  },
  {
    name: 'Crimson Classic',
    bg: '#FFFFFF',
    from: '#FEF2F2',
    to: '#FFFFFF',
    accent: '#B91C1C',
    grad: true,
  },
  {
    name: 'Golden Navy',
    bg: '#FFFFFF',
    from: '#FFFBEB',
    to: '#F8FAFC',
    accent: '#1E3A8A',
    grad: true,
  },
  {
    name: 'Pure Minimal',
    bg: '#FFFFFF',
    from: '#FFFFFF',
    to: '#FFFFFF',
    accent: '#0F172A',
    grad: false,
  },
  {
    name: 'Dark Executive',
    bg: '#0F172A',
    from: '#0F172A',
    to: '#1E293B',
    accent: '#6366F1',
    grad: true,
  },
];

export type LeftToolTab =
  | 'add'
  | 'fields'
  | 'themes'
  | 'upload'
  | 'watermark'
  | 'layers';
