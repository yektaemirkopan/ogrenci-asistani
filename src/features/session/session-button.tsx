import { Pressable, StyleSheet, Text } from 'react-native';

import { colors } from '@/theme/colors';
import { layout } from '@/theme/layout';
import { fonts } from '@/theme/typography';

type Props = {
  label: string;
  tone: 'main' | 'soft' | 'outline';
  onPress: () => void;
};

const TONES = {
  main: { background: colors.brand, border: colors.brand, label: colors.textOnBrand },
  soft: { background: colors.unselected, border: colors.unselected, label: colors.primary },
  outline: { background: colors.card, border: colors.blankChart, label: colors.primary },
};

/** Large button on the session screen. */
export function SessionButton({ label, tone, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: TONES[tone].background, borderColor: TONES[tone].border },
        pressed && styles.pressed,
      ]}>
      <Text style={[styles.label, { color: TONES[tone].label }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    // Two buttons share a row and wrap when the text is large.
    flexGrow: 1,
    flexBasis: 140,
    minHeight: layout.mainButtonHeight,
    borderWidth: 1.5,
    borderRadius: layout.radius.button,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  label: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 18,
    lineHeight: 24,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
});
