import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ArchivedQuestion } from '@/db/questions';
import { useStrings } from '@/i18n';
import { colors } from '@/theme/colors';
import { layout } from '@/theme/layout';
import { text } from '@/theme/typography';

import { dateLabel } from './date-label';
import { photoUri } from './question-images';
import { QuestionPhoto } from './question-photo';
import { ResultMark } from './result-mark';

/** More marks than this would not fit beside the photo. */
const SHOWN_MARKS = 5;

type Props = {
  question: ArchivedQuestion;
  now: number;
  onPress: () => void;
};

/** One question in the archive list. */
export function QuestionRow({ question, now, onPress }: Props) {
  const s = useStrings();
  const { subjectName, topicName, attempts, lastAttemptAt } = question;
  const date = dateLabel(s, lastAttemptAt, now);
  const last = attempts[attempts.length - 1];

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={[
        topicName ?? subjectName,
        topicName && subjectName,
        date,
        question.code,
        s.archive.attempts(attempts.length),
        last && s.archive.lastResult(s.archive.results[last]),
      ]
        .filter(Boolean)
        .join(', ')}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <QuestionPhoto uri={question.imagePath ? photoUri(question.imagePath) : null} fit="cover" style={styles.photo} />
      <View style={styles.info}>
        <Text style={styles.title}>{topicName ?? subjectName}</Text>
        <Text style={styles.meta}>{topicName ? `${subjectName} · ${date}` : date}</Text>
        <Text style={styles.meta}>{question.code}</Text>
        <View style={styles.attempts}>
          {attempts.slice(-SHOWN_MARKS).map((result, i) => (
            <ResultMark key={i} result={result} size={22} />
          ))}
          <Text style={styles.meta}>{s.archive.attempts(attempts.length)}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 12,
    borderRadius: layout.radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  pressed: {
    opacity: 0.85,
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
});
