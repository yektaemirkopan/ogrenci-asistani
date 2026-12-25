import { Pressable, StyleSheet, Text } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors } from '@/theme/colors';
import { layout } from '@/theme/layout';
import { text } from '@/theme/typography';

/** Arrow with a label at the top of a page without tabs. */
export function BackButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={styles.button}>
      <Svg width={20} height={20} viewBox="0 0 20 20" fill="none">
        <Path
          d="M12.5 4.5 7 10l5.5 5.5"
          stroke={colors.primary}
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignSelf: 'flex-start',
    minHeight: layout.minTouch,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  label: {
    ...text.bodyStrong,
    color: colors.primary,
  },
});
