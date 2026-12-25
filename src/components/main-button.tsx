import { Pressable, StyleSheet, Text } from 'react-native';

import { colors } from '@/theme/colors';
import { layout } from '@/theme/layout';
import { text } from '@/theme/typography';

type Props = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
};

/** The full-width dark button at the bottom of a page. */
export function MainButton({ label, onPress, disabled = false }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [styles.button, pressed && styles.pressed, disabled && styles.disabled]}>
      <Text style={[styles.label, disabled && styles.disabledLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: layout.mainButtonHeight,
    borderRadius: layout.radius.button,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  label: {
    ...text.bodyStrong,
    fontSize: 18,
    lineHeight: 24,
    textAlign: 'center',
    color: colors.textOnPrimary,
  },
  disabled: {
    backgroundColor: colors.divider,
  },
  disabledLabel: {
    color: colors.textSecondarySmall,
  },
  pressed: {
    opacity: 0.85,
  },
});
