import { Pressable, StyleSheet, Text } from 'react-native';

import { colors } from '@/theme/colors';
import { fonts, text } from '@/theme/typography';

type Props = {
  label: string;
  selected: boolean;
  onPress: () => void;
};

/** Rounded choice button. A check mark shows the selection as well as the color. */
export function Chip({ label, selected, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      style={({ pressed }) => [styles.chip, selected && styles.selected, pressed && styles.pressed]}>
      <Text style={[styles.label, selected && styles.selectedLabel]}>{selected ? `${label} ✓` : label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 48,
    maxWidth: '100%',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 24,
    backgroundColor: colors.unselected,
  },
  selected: {
    backgroundColor: colors.primary,
  },
  label: {
    ...text.body,
    fontFamily: fonts.bodyMedium,
    color: colors.primary,
  },
  selectedLabel: {
    color: colors.textOnPrimary,
  },
  pressed: {
    opacity: 0.85,
  },
});
