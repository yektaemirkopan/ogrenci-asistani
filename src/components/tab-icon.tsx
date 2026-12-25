import type { ColorValue } from 'react-native';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors } from '@/theme/colors';

/** Line drawings from the mockup, 24×24. */
const ICON_PATHS = {
  study: 'M12 7v5.5l3.5 2M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z',
  archive: 'M6 3.5h12v17l-6-4.5-6 4.5zM9.7 7.7l4.6 4.6M14.3 7.7l-4.6 4.6',
  report: 'M4 20.5h16M7 16.5v-5M12 16.5v-10M17 16.5v-7',
} as const;

export type TabIconName = keyof typeof ICON_PATHS;

type Props = {
  name: TabIconName;
  color: ColorValue;
  focused: boolean;
};

/**
 * Tab icon with a pill behind it when selected. The pill is not the only
 * sign of selection: the label color changes too, and screen readers hear
 * "selected" from the tab bar itself.
 */
export function TabIcon({ name, color, focused }: Props) {
  return (
    <View style={[styles.pill, focused && styles.pillFocused]}>
      <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
        <Path
          d={ICON_PATHS[name]}
          stroke={color}
          strokeWidth={2.1}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </View>
  );
}

/** Size of the pill, used by the tab bar to make room for it. */
export const TAB_ICON_BOX = { width: 64, height: 30 } as const;

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: 18,
    paddingVertical: 3,
    borderRadius: 14,
  },
  pillFocused: {
    backgroundColor: colors.unselected,
  },
});
