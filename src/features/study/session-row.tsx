import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { TodaySession } from '@/db/study';
import { useStrings } from '@/i18n';
import { formatClockRange, formatDuration } from '@/lib/time';
import { colors } from '@/theme/colors';
import { layout } from '@/theme/layout';
import { text } from '@/theme/typography';

type Props = {
  session: TodaySession;
  /** Shown before the time in lists that cover several days. */
  date?: string;
  onPress: () => void;
};

/** One finished session. Tapping it opens the result and time editor. */
export function SessionRow({ session, date, onPress }: Props) {
  const s = useStrings();
  const clock = formatClockRange(session.startedAt, session.endedAt);
  const time = date ? `${date} · ${clock}` : clock;
  const duration = formatDuration(session.durationMs, s.units);
  const amount =
    session.questionCount === null
      ? s.study.noResult
      : session.questionCount > 0
        ? s.study.questionCount(session.questionCount)
        : s.study.topicStudy;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${session.title}, ${time}, ${duration}, ${amount}`}
      accessibilityHint={s.study.editHint}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.left}>
        <Text style={styles.title}>{session.title}</Text>
        <Text style={styles.meta}>
          {time} · {duration}
        </Text>
      </View>
      <View style={styles.right}>
        <Text style={styles.amount}>{amount}</Text>
        <Text style={styles.edit}>{s.study.edit}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 64,
    backgroundColor: colors.card,
    borderRadius: layout.radius.card,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  left: {
    flexShrink: 1,
    gap: 2,
  },
  right: {
    alignItems: 'flex-end',
    gap: 2,
  },
  title: {
    ...text.bodyStrong,
    color: colors.primary,
  },
  meta: {
    ...text.small,
    color: colors.textSecondarySmall,
  },
  amount: {
    ...text.bodyStrong,
    color: colors.primary,
  },
  edit: {
    ...text.smallStrong,
    color: colors.correct,
  },
  pressed: {
    opacity: 0.85,
  },
});
