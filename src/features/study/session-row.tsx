import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { SubjectIcon } from '@/components/icon-box';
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
  /** The first and last rows round the corners of the list. */
  first: boolean;
  last: boolean;
  onPress: () => void;
};

/** One finished session in a joined list. Tapping it opens the result and time editor. */
export function SessionRow({ session, date, first, last, onPress }: Props) {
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
      style={({ pressed }) => [styles.row, first && styles.first, last && styles.last, pressed && styles.pressed]}>
      <SubjectIcon name={session.subjectName} />
      <View style={styles.names}>
        <Text style={styles.title}>{session.subjectName}</Text>
        {session.topicName ? <Text style={styles.meta}>{session.topicName}</Text> : null}
        <Text style={styles.meta}>{time}</Text>
      </View>
      <View style={styles.right}>
        <Text style={styles.title}>{duration}</Text>
        <Text style={styles.meta}>{amount}</Text>
      </View>
      <Icon name="right" color={colors.textSecondarySmall} size={16} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  first: {
    borderTopWidth: 1,
    borderTopLeftRadius: layout.radius.card,
    borderTopRightRadius: layout.radius.card,
  },
  last: {
    borderBottomLeftRadius: layout.radius.card,
    borderBottomRightRadius: layout.radius.card,
  },
  names: {
    flex: 1,
  },
  right: {
    maxWidth: '45%',
    alignItems: 'flex-end',
  },
  title: {
    ...text.bodyStrong,
    color: colors.primary,
  },
  meta: {
    ...text.small,
    color: colors.textSecondarySmall,
  },
  pressed: {
    opacity: 0.85,
  },
});
