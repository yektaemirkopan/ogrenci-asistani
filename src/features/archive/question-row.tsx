import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import type { ArchivedQuestion, AttemptResult } from '@/db/questions';
import { useStrings } from '@/i18n';
import { daysAgo } from '@/lib/time';
import { colors } from '@/theme/colors';
import { layout } from '@/theme/layout';
import { text } from '@/theme/typography';

import { photoUri } from './question-images';
import { QuestionPhoto } from './question-photo';

const MARKS: Record<AttemptResult, { color: string; path: string }> = {
  correct: { color: colors.correct, path: 'M2.5 7.5 5.8 10.8 11.5 3.8' },
  wrong: { color: colors.wrongButton, path: 'M3 3l8 8M11 3l-8 8' },
  blank: { color: colors.blankButton, path: 'M3 7h8' },
};

/** More marks than this would not fit beside the photo. */
const SHOWN_MARKS = 5;

/** One question in the archive list. */
export function QuestionRow({ question, now }: { question: ArchivedQuestion; now: number }) {
  const s = useStrings();
  const { subjectName, topicName, attempts, lastAttemptAt } = question;

  const days = daysAgo(lastAttemptAt, now);
  const date =
    days === 0
      ? s.archive.today
      : days === 1
        ? s.archive.yesterday
        : new Intl.DateTimeFormat(s.locale, { day: 'numeric', month: 'long' }).format(lastAttemptAt);

  return (
    <View style={styles.row}>
      <QuestionPhoto uri={question.imagePath ? photoUri(question.imagePath) : null} fit="cover" style={styles.photo} />
      <View style={styles.info} accessible>
        <Text style={styles.title}>{topicName ?? subjectName}</Text>
        <Text style={styles.meta}>{topicName ? `${subjectName} · ${date}` : date}</Text>
        <Text style={styles.meta}>{question.code}</Text>
        <View style={styles.attempts}>
          {attempts.slice(-SHOWN_MARKS).map((result, i) => (
            <View
              key={i}
              accessible
              accessibilityLabel={s.archive.results[result]}
              style={[styles.mark, { backgroundColor: MARKS[result].color }]}>
              <Svg width={14} height={14} viewBox="0 0 14 14" fill="none">
                <Path
                  d={MARKS[result].path}
                  stroke={colors.card}
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>
            </View>
          ))}
          <Text style={styles.meta}>{s.archive.attempts(attempts.length)}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 12,
    borderRadius: layout.radius.card,
    backgroundColor: colors.card,
  },
  photo: {
    width: 76,
    height: 76,
    borderRadius: 10,
  },
  info: {
    flex: 1,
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
  attempts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  mark: {
    width: 22,
    height: 22,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
