import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { SubjectIcon } from '@/components/icon-box';
import { useStrings } from '@/i18n';
import type { ReportSubject } from '@/lib/report';
import { formatDuration } from '@/lib/time';
import { colors } from '@/theme/colors';
import { layout } from '@/theme/layout';
import { text } from '@/theme/typography';

/** One subject's time, questions and success rate. Opens to show its topics. */
export function SubjectReport({ subject }: { subject: ReportSubject }) {
  const s = useStrings();
  const [open, setOpen] = useState(false);
  const percent = (rate: number | null) => (rate === null ? '–' : s.result.percent(rate));
  const amount = (n: number) => (n > 0 ? s.study.questionCount(n) : s.report.noQuestions);

  return (
    <View style={styles.card}>
      <Pressable
        onPress={() => setOpen(!open)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityHint={open ? s.report.hideTopics : s.report.showTopics}
        accessibilityLabel={[
          subject.name,
          formatDuration(subject.durationMs, s.units),
          amount(subject.questionCount),
          subject.rate !== null && `${s.report.success} ${percent(subject.rate)}`,
        ]
          .filter(Boolean)
          .join(', ')}
        style={styles.summary}>
        <View style={styles.top}>
          <SubjectIcon name={subject.name} />
          <View style={styles.names}>
            <Text style={styles.strong}>{subject.name}</Text>
            <Text style={styles.small}>
              {formatDuration(subject.durationMs, s.units)} · {amount(subject.questionCount)}
            </Text>
          </View>
          <Text style={styles.strong}>{percent(subject.rate)}</Text>
          <Icon name={open ? 'up' : 'down'} color={colors.textSecondary} size={20} />
        </View>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${subject.rate ?? 0}%` }]} />
        </View>
      </Pressable>
      {open ? (
        <View style={styles.topics}>
          {subject.topics.map((topic) => (
            <View key={topic.id} style={styles.topic} accessible>
              <Text style={[styles.body, styles.name]}>{topic.name ?? s.report.noTopic}</Text>
              <Text style={styles.topicLine}>
                {topic.questionCount > 0
                  ? `${s.study.questionCount(topic.questionCount)} · ${percent(topic.rate)}`
                  : formatDuration(topic.durationMs, s.units)}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: layout.radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  summary: {
    minHeight: 64,
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 8,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  names: {
    flex: 1,
  },
  name: {
    flexShrink: 1,
  },
  strong: {
    ...text.bodyStrong,
    color: colors.primary,
  },
  small: {
    ...text.small,
    color: colors.textSecondary,
  },
  track: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor: colors.unselected,
  },
  fill: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.correct,
  },
  topics: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  topic: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 9,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  body: {
    ...text.body,
    color: colors.primary,
  },
  topicLine: {
    ...text.body,
    flexShrink: 0,
    color: colors.textSecondary,
  },
});
