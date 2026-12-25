import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors } from '@/theme/colors';
import { fonts, text } from '@/theme/typography';

type Props = {
  label: string;
  color: string;
  value: string;
  onChangeText: (value: string) => void;
  onStep: (by: 1 | -1) => void;
  decreaseLabel: string;
  increaseLabel: string;
};

/** A count with minus and plus buttons and a box to type in. */
export function CountRow({ label, color, value, onChangeText, onStep, decreaseLabel, increaseLabel }: Props) {
  return (
    <View style={styles.row}>
      <View style={styles.name}>
        <View style={[styles.dot, { backgroundColor: color }]} />
        <Text style={styles.label}>{label}</Text>
      </View>
      <View style={styles.controls}>
        <StepButton label={decreaseLabel} path="M4 10h12" onPress={() => onStep(-1)} />
        <TextInput
          value={value}
          onChangeText={(typed) => onChangeText(typed.replace(/\D/g, '').slice(0, 3))}
          inputMode="numeric"
          selectTextOnFocus
          maxFontSizeMultiplier={1.4}
          placeholder="0"
          placeholderTextColor={colors.textSecondarySmall}
          accessibilityLabel={label}
          style={styles.input}
        />
        <StepButton label={increaseLabel} path="M4 10h12M10 4v12" onPress={() => onStep(1)} />
      </View>
    </View>
  );
}

function StepButton({ label, path, onPress }: { label: string; path: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.step, pressed && styles.pressed]}>
      <Svg width={20} height={20} viewBox="0 0 20 20">
        <Path d={path} stroke={colors.primary} strokeWidth={2.4} strokeLinecap="round" />
      </Svg>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  name: {
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 4,
  },
  label: {
    ...text.bodyStrong,
    flexShrink: 1,
    color: colors.primary,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginLeft: 'auto',
  },
  step: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.unselected,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    width: 64,
    minHeight: 48,
    paddingVertical: 0,
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: colors.blankChart,
    borderRadius: 14,
    backgroundColor: colors.card,
    textAlign: 'center',
    fontFamily: fonts.headingSemiBold,
    fontSize: 22,
    color: colors.primary,
  },
  pressed: {
    opacity: 0.7,
  },
});
