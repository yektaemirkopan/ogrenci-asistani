/** Colors from docs/PROJE.md, section 5. Use these names, never raw hex codes in screens. */
export const colors = {
  background: '#E9F0EC',
  card: '#FBFDFB',
  /** Dark surface, main button, main text. */
  primary: '#12302B',
  /** Second button on the dark session screen. */
  primarySoft: '#1F473F',
  textOnPrimary: '#F1F6F3',
  textOnPrimaryMuted: '#BFD3CB',
  /** Link color on the dark card ("Değiştir"). */
  linkOnPrimary: '#F2B65A',
  /** Clock digits while a session is paused. */
  clockStopped: '#8FAAA0',
  dividerOnPrimary: '#2E5A52',
  textSecondary: '#3F524D',
  textSecondarySmall: '#4A5D57',
  /** Unselected chip or button, selected tab indicator. */
  unselected: '#D3E1DA',
  /** Dims the screen behind a bottom sheet. */
  backdrop: 'rgba(8, 24, 21, 0.62)',
  divider: '#C9D7D0',
  /** Start button and running session. */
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
