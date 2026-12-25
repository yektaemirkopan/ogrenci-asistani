import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { MainButton } from '@/components/main-button';
import type { FinishedSession } from '@/db/results';
import { useStrings } from '@/i18n';
import { editTimes, type FinishedTimes } from '@/lib/edit-times';
import { readResult, stepResult, successRate, type ResultInput } from '@/lib/results';
import { questionCount, type SessionResult } from '@/lib/sessions';
import { formatClock, formatClockRange, formatDuration, workDurationMs } from '@/lib/time';
import { colors } from '@/theme/colors';
import { layout } from '@/theme/layout';
import { fonts, text } from '@/theme/typography';

import { CountRow } from './count-row';
import { TimeField } from './time-field';

type Props = {
  session: FinishedSession;
  /** "Ders 1 / 2", or null for a single subject. */
  step: string | null;
  /** Null when there is nothing to go back to. */
  back: { label: string; onPress: () => void } | null;
  saveLabel: string;
  onSave: (times: FinishedTimes, result: SessionResult) => void;
};

const startingInput = (result: SessionResult | null): ResultInput =>
  result
    ? { total: String(questionCount(result)), correct: String(result.correct), wrong: String(result.wrong) }
    : { total: '', correct: '', wrong: '' };

/** Question counts and corrected times of one session. */
export function ResultForm({ session, step, back, saveLabel, onSave }: Props) {
  const s = useStrings();
  const [input, setInput] = useState(() => startingInput(session.result));
  const [editingTime, setEditingTime] = useState(false);
  const [startClock, setStartClock] = useState(() => formatClock(session.startedAt));
  const [endClock, setEndClock] = useState(() => formatClock(session.endedAt));
  // Limit for "not in the future", refreshed whenever a time is typed.
  const [now, setNow] = useState(() => Date.now());

  const { total, ...result } = readResult(input);
  const edited = editTimes(session, startClock, endClock, now);
  const times = 'error' in edited ? null : edited;
  const shown = times ?? session;
  const rate = successRate(result.correct, result.wrong);

  const error =
    result.blank < 0
      ? s.result.tooMany(result.correct + result.wrong, total)
      : 'error' in edited
        ? s.result.timeErrors[edited.error]
        : null;

  const rows = [
    { key: 'total', label: s.result.total, color: colors.primary },
    { key: 'correct', label: s.result.correct, color: colors.correct },
    { key: 'wrong', label: s.result.wrong, color: colors.wrongChart },
  ] as const;

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior="padding" style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.top}>
            {back ? (
              <Pressable onPress={back.onPress} accessibilityRole="button" style={styles.back}>
                <Svg width={20} height={20} viewBox="0 0 20 20" fill="none">
                  <Path
                    d="M12.5 4.5 7 10l5.5 5.5"
                    stroke={colors.primary}
                    strokeWidth={2.2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </Svg>
                <Text style={styles.backLabel}>{back.label}</Text>
              </Pressable>
            ) : null}
            {step ? <Text style={styles.step}>{step}</Text> : null}
          </View>

          <View style={styles.heading}>
            <Text style={styles.title} accessibilityRole="header">
              {session.title}
            </Text>
            <View style={styles.timeLine}>
              <Text style={styles.muted}>
                {formatDuration(workDurationMs(shown, session.breaks, now), s.units)} ·{' '}
                {formatClockRange(shown.startedAt, shown.endedAt)}
              </Text>
              <Pressable
                onPress={() => setEditingTime(!editingTime)}
                accessibilityRole="button"
                accessibilityState={{ expanded: editingTime }}
                style={styles.fixTime}>
                <Text style={styles.fixTimeLabel}>{s.result.fixTime}</Text>
              </Pressable>
            </View>
            {editingTime ? (
              <View style={styles.timeFields}>
                <TimeField
                  label={s.result.start}
                  value={startClock}
                  onChangeText={(value) => {
                    setStartClock(value);
                    setNow(Date.now());
                  }}
                />
                <TimeField
                  label={s.result.end}
                  value={endClock}
                  onChangeText={(value) => {
                    setEndClock(value);
                    setNow(Date.now());
                  }}
                />
              </View>
            ) : null}
          </View>

          <View style={styles.card}>
            {rows.map(({ key, label, color }) => (
              <CountRow
                key={key}
                label={label}
                color={color}
                value={input[key]}
                onChangeText={(value) => setInput({ ...input, [key]: value })}
                onStep={(by) => setInput(stepResult(input, key, by))}
                decreaseLabel={s.result.decrease(label)}
                increaseLabel={s.result.increase(label)}
              />
            ))}
            <View style={styles.blankRow} accessible>
              <View style={styles.blankName}>
                <View style={styles.blankDot} />
                <Text style={styles.blankLabel}>{s.result.blank}</Text>
              </View>
              <Text style={styles.remaining}>{s.result.remaining}</Text>
              <Text style={styles.blankValue}>{result.blank < 0 ? '?' : result.blank}</Text>
            </View>
          </View>

          {error ? (
            <Text style={styles.error} accessibilityRole="alert" accessibilityLiveRegion="polite">
              {error}
            </Text>
          ) : rate !== null ? (
            <View style={styles.rate} accessible>
              <Text style={styles.rateValue}>{s.result.percent(rate)}</Text>
              <Text style={styles.rateNote}>{s.result.rateNote}</Text>
            </View>
          ) : total === 0 ? (
            <Text style={styles.muted}>{s.result.noQuestions}</Text>
          ) : null}

          <View style={styles.save}>
            <MainButton
              label={saveLabel}
              disabled={error !== null}
              onPress={() => {
                if (times) onSave(times, result);
              }}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: layout.screenPadding,
    paddingTop: 12,
    paddingBottom: 24,
    gap: 20,
  },
  top: {
    minHeight: layout.minTouch,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  back: {
    minHeight: layout.minTouch,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  backLabel: {
    ...text.bodyStrong,
    color: colors.primary,
  },
  step: {
    ...text.body,
    marginLeft: 'auto',
    color: colors.textSecondarySmall,
  },
  heading: {
    gap: 4,
  },
  title: {
    ...text.title,
    color: colors.primary,
  },
  timeLine: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: 12,
  },
  muted: {
    ...text.body,
    color: colors.textSecondary,
  },
  fixTime: {
    minHeight: layout.minTouch,
    justifyContent: 'center',
  },
  fixTimeLabel: {
    ...text.bodyStrong,
    color: colors.correct,
  },
  timeFields: {
    flexDirection: 'row',
    gap: 12,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 20,
    paddingVertical: 4,
    paddingHorizontal: 16,
  },
  blankRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 14,
  },
  blankName: {
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  blankDot: {
    width: 12,
    height: 12,
    borderRadius: 4,
    backgroundColor: colors.blankChart,
  },
  blankLabel: {
    ...text.bodyStrong,
    color: colors.primary,
  },
  remaining: {
    ...text.small,
    color: colors.textSecondarySmall,
  },
  blankValue: {
    fontFamily: fonts.headingSemiBold,
    fontSize: 22,
    lineHeight: 28,
    minWidth: 28,
    textAlign: 'right',
    color: colors.primary,
  },
  error: {
    ...text.body,
    fontFamily: fonts.bodyMedium,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: colors.errorBackground,
    color: colors.errorText,
  },
  rate: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  rateValue: {
    fontFamily: fonts.headingBold,
    fontSize: 36,
    lineHeight: 42,
    color: colors.primary,
  },
  rateNote: {
    ...text.small,
    flex: 1,
    color: colors.textSecondary,
  },
  save: {
    marginTop: 'auto',
  },
});
