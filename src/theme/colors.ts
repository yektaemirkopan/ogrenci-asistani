/** Colors from docs/PROJE.md, section 5. Use these names, never raw hex codes in screens. */
export const colors = {
  background: '#FBFDFB',
  card: '#FFFFFF',
  /** Thin line around cards, which are almost the color of the page. */
  border: '#DCE8E2',
  /** Main buttons, chosen options and the summary card. */
  brand: '#12806A',
  textOnBrand: '#FFFFFF',
  /** Behind icons, dates and the selected tab. */
  brandSoft: '#E4F2EC',
  /** Small dot on the summary card's drawing. */
  heroDot: '#F3E3A0',
  /** Dark session screen, main text. */
  primary: '#12302B',
  /** Second button on the dark session screen. */
  primarySoft: '#1F473F',
  textOnPrimary: '#F1F6F3',
  textOnPrimaryMuted: '#BFD3CB',
  /** Link color on a dark surface ("Geri al"). */
  linkOnPrimary: '#F2B65A',
  /** Clock digits while a session is paused. */
  clockStopped: '#8FAAA0',
  dividerOnPrimary: '#2E5A52',
  textSecondary: '#3F524D',
  textSecondarySmall: '#4A5D57',
  /** Unselected chip or button. */
  unselected: '#E1EDE7',
  /** Dims the screen behind a bottom sheet. */
  backdrop: 'rgba(8, 24, 21, 0.62)',
  divider: '#DCE8E2',
  /** Running session. */
  accent: '#E8A33D',
  textOnAccent: '#1E1A10',
  correct: '#12806A',
  errorBackground: '#FBE3D8',
  errorText: '#7A2E08',
  /** Columns beside the selected one. */
  chartFaded: '#9CC7B9',
  wrongChart: '#D9622B',
  wrongButton: '#C2501C',
  blankChart: '#7F928B',
  blankButton: '#5F726B',
} as const;

/** Squares behind subject icons. The subject's name is always beside them. */
export const subjectTones = {
  green: { color: '#12806A', background: '#E1F2EB' },
  purple: { color: '#5B4B9A', background: '#EFEBF8' },
  yellow: { color: '#6B6110', background: '#F5F0DA' },
  blue: { color: '#2A5C94', background: '#E3EDF8' },
  orange: { color: '#94461A', background: '#FBEADF' },
} as const;
