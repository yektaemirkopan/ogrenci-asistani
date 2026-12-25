import type { TextStyle } from 'react-native';

/**
 * Font family names as loaded in src/app/_layout.tsx.
 * Each weight is its own family; do not set fontWeight together with these,
 * Android would then fall back to the system font.
 */
export const fonts = {
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemiBold: 'Inter_600SemiBold',
  headingSemiBold: 'Inter_600SemiBold',
  headingBold: 'Inter_700Bold',
} as const;

/**
 * Text styles from the mockup (1rem = 16). Sizes are a starting point:
 * React Native scales them with the phone's text size setting.
 */
export const text = {
  title: { fontFamily: fonts.headingBold, fontSize: 32, lineHeight: 38, letterSpacing: -0.8 },
  /** The big number on the green card. */
  hero: { fontFamily: fonts.headingBold, fontSize: 34, lineHeight: 41, letterSpacing: -0.8 },
  /** Small capitals above a page title. */
  eyebrow: { fontFamily: fonts.bodySemiBold, fontSize: 12, lineHeight: 17, letterSpacing: 1.3 },
  sectionTitle: { fontFamily: fonts.headingBold, fontSize: 20, lineHeight: 26, letterSpacing: -0.4 },
  cardTitle: { fontFamily: fonts.headingSemiBold, fontSize: 24, lineHeight: 29 },
  bigButton: { fontFamily: fonts.headingSemiBold, fontSize: 18, lineHeight: 24 },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 22 },
  bodyStrong: { fontFamily: fonts.bodySemiBold, fontSize: 16, lineHeight: 22 },
  small: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20 },
  smallStrong: { fontFamily: fonts.bodySemiBold, fontSize: 14, lineHeight: 20 },
  tabLabel: { fontFamily: fonts.bodySemiBold, fontSize: 13, lineHeight: 18 },
} satisfies Record<string, TextStyle>;

/** Equal-width digits, so a running clock does not jitter. */
export const tabularNumbers: TextStyle = { fontVariant: ['tabular-nums'] };
