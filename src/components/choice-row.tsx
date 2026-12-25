import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';
import { text } from '@/theme/typography';

type Props<T extends string> = {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

/** A label with equal buttons below, exactly one of them selected. */
export function ChoiceRow<T extends string>({ label, options, value, onChange }: Props<T>) {
  return (
    <View style={styles.group}>
      <Text style={styles.heading}>{label}</Text>
      <View style={styles.options} accessibilityRole="radiogroup" accessibilityLabel={label}>
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <Pressable
              key={option.value}
              onPress={() => onChange(option.value)}
              accessibilityRole="radio"
              accessibilityLabel={option.label}
              accessibilityState={{ checked: selected }}
              style={({ pressed }) => [styles.option, selected && styles.selected, pressed && styles.pressed]}>
              <Text style={[styles.optionLabel, selected && styles.selectedLabel]}>
                {selected ? `${option.label} ✓` : option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    gap: 8,
  },
  heading: {
    ...text.bodyStrong,
    color: colors.primary,
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  option: {
    flexGrow: 1,
    flexBasis: 88,
    minHeight: 48,
    borderRadius: 14,
    paddingHorizontal: 8,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.unselected,
  },
  selected: {
    backgroundColor: colors.primary,
  },
  optionLabel: {
    ...text.bodyStrong,
    textAlign: 'center',
    color: colors.primary,
  },
  selectedLabel: {
    color: colors.textOnPrimary,
  },
  pressed: {
    opacity: 0.85,
  },
});
