import { StyleSheet, Text, View } from 'react-native';

import { useStrings } from '@/i18n';
import type { Report } from '@/lib/report';
import { colors } from '@/theme/colors';
import { fonts, text } from '@/theme/typography';

/** Questions solved in sessions: total, success rate and how they split. */
export function ResultCard({ report }: { report: Report }) {
  const s = useStrings();
  const parts = [
    { key: 'correct', count: report.correct, color: colors.correct },
    { key: 'wrong', count: report.wrong, color: colors.wrongChart },
    { key: 'blank', count: report.blank, color: colors.blankChart },
  ] as const;

  return (
    <View style={styles.card}>
      <View style={styles.figures}>
        <View accessible>
          <Text style={styles.figure}>{report.questionCount}</Text>
          <Text style={styles.muted}>{s.report.solved}</Text>
        </View>
        <View accessible style={styles.right}>
          <Text style={styles.figure}>{report.rate === null ? '–' : s.result.percent(report.rate)}</Text>
          <Text style={styles.muted}>{s.report.success}</Text>
        </View>
      </View>
      {report.questionCount > 0 ? (
        <View style={styles.bar} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {parts.map(({ key, count, color }) =>
            count > 0 ? <View key={key} style={[styles.part, { flexGrow: count, backgroundColor: color }]} /> : null,
          )}
        </View>
      ) : null}
      <View style={styles.legend}>
        {parts.map(({ key, count, color }) => (
          <View key={key} style={styles.legendItem} accessible>
            <View style={[styles.dot, { backgroundColor: color }]} />
            <Text style={styles.legendLabel}>{s.report.counts[key](count)}</Text>
          </View>
        ))}
      </View>
      <Text style={styles.note}>{s.report.rateNote}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingVertical: 18,
    paddingHorizontal: 16,
    gap: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  figures: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  right: {
    alignItems: 'flex-end',
  },
  figure: {
    fontFamily: fonts.headingBold,
    fontSize: 28,
    lineHeight: 34,
    color: colors.primary,
  },
  muted: {
    ...text.body,
    color: colors.textSecondary,
  },
  bar: {
    height: 16,
    flexDirection: 'row',
    gap: 2,
  },
  part: {
    flexBasis: 0,
    minWidth: 3,
    borderRadius: 4,
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    columnGap: 14,
    rowGap: 6,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 4,
  },
  legendLabel: {
    ...text.body,
    color: colors.primary,
  },
  note: {
    ...text.small,
    color: colors.textSecondary,
  },
});
