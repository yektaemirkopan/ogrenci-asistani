import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useStrings } from '@/i18n';
import type { ReportBar } from '@/lib/report';
import { formatDuration } from '@/lib/time';
import { colors } from '@/theme/colors';
import { layout } from '@/theme/layout';
import { text } from '@/theme/typography';

import { barName, shortDate, weekday } from './date-text';

/** Study time per day, or per week for long ranges. Tapping a column shows its time above. */
export function TimeChart({ bars }: { bars: ReportBar[] }) {
  const s = useStrings();
  const [selectedStart, setSelectedStart] = useState<number | null>(null);
  const selected = bars.find((b) => b.start === selectedStart);
  const highest = Math.max(1, ...bars.map((b) => b.durationMs));
  const byDay = bars.length <= 7;
  const axis = byDay
    ? bars.map((b) => ({ key: b.start, label: weekday(s.locale, b.start) }))
    : [bars[0], bars[Math.floor((bars.length - 1) / 2)], bars[bars.length - 1]].map((b) => ({
        key: b.start,
        label: shortDate(s.locale, b.start),
      }));

  return (
    <View style={styles.chart}>
      <Text style={styles.caption} accessibilityLiveRegion="polite">
        {selected
          ? `${barName(s.locale, selected)}: ${formatDuration(selected.durationMs, s.units)}`
          : s.report.highest(formatDuration(highest, s.units))}
      </Text>
      <View style={styles.plot}>
        {bars.map((bar) => {
          const isSelected = bar === selected;
          return (
            <Pressable
              key={bar.start}
              onPress={() => setSelectedStart(isSelected ? null : bar.start)}
              accessibilityRole="button"
              accessibilityLabel={`${barName(s.locale, bar)}, ${formatDuration(bar.durationMs, s.units)}`}
              accessibilityState={{ selected: isSelected }}
              style={styles.slot}>
              <View
                style={[
                  styles.bar,
                  // At least 3% so a short session is still visible.
                  { height: bar.durationMs > 0 ? `${Math.max(3, (100 * bar.durationMs) / highest)}%` : 0 },
                  selected && !isSelected && styles.faded,
                ]}
              />
            </Pressable>
          );
        })}
      </View>
      <View style={styles.axis} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {axis.map(({ key, label }) => (
          <Text key={key} numberOfLines={1} maxFontSizeMultiplier={1.3} style={[styles.axisLabel, byDay && styles.axisDay]}>
            {label}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  chart: {
    gap: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: layout.radius.card,
    backgroundColor: colors.card,
  },
  caption: {
    ...text.small,
    color: colors.textSecondary,
  },
  plot: {
    height: 132,
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.blankChart,
  },
  slot: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: 1,
  },
  bar: {
    width: '100%',
    maxWidth: 24,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    backgroundColor: colors.correct,
  },
  faded: {
    backgroundColor: colors.chartFaded,
  },
  axis: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  axisLabel: {
    ...text.small,
    fontSize: 13,
    textAlign: 'center',
    color: colors.textSecondarySmall,
  },
  axisDay: {
    flex: 1,
  },
});
