import { useEffect, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import type { LiveSession } from '@/db/live-session';
import { useStrings } from '@/i18n';
import { liveClock } from '@/lib/live';
import { formatClock, formatDuration, formatTimer } from '@/lib/time';
import { colors } from '@/theme/colors';
import { fonts, tabularNumbers, text } from '@/theme/typography';

/**
 * Big clock with the state above and a note below. The timer here only redraws
 * the text; the time itself always comes from the saved timestamps.
 */
export function SessionClock({ session }: { session: LiveSession }) {
  const s = useStrings();
  const { width } = useWindowDimensions();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, []);

  const { mode, studiedMs, stoppedMs, restMs } = liveClock(session, session.breaks, now);
  const running = mode === 'run';
  const label = running ? s.session.running : mode === 'rest' ? s.session.resting : s.session.paused;
  const note =
    mode === 'rest'
      ? s.session.restFor(formatTimer(stoppedMs))
      : mode === 'pause'
        ? s.session.pausedFor(formatTimer(stoppedMs))
        : restMs > 0
          ? s.session.restTotal(formatDuration(restMs, s.units))
          : s.session.startedAt(formatClock(session.startedAt));

  return (
    <View style={styles.container}>
      <View style={[styles.tag, running && styles.tagRunning]}>
        <Text style={[styles.tagLabel, running && styles.tagLabelRunning]}>{label}</Text>
      </View>
      <Text
        accessibilityRole="timer"
        accessibilityLabel={formatDuration(studiedMs, s.units)}
        numberOfLines={1}
        adjustsFontSizeToFit
        maxFontSizeMultiplier={1.2}
        style={[styles.clock, { fontSize: Math.min(96, Math.max(56, width * 0.21)) }, !running && styles.clockStopped]}>
        {formatTimer(studiedMs)}
      </Text>
      <Text style={styles.note}>{note}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 16,
  },
  tag: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: colors.primarySoft,
  },
  tagRunning: {
    backgroundColor: colors.accent,
  },
  tagLabel: {
    ...text.bodyStrong,
    color: colors.textOnPrimary,
  },
  tagLabelRunning: {
    color: colors.textOnAccent,
  },
  clock: {
    ...tabularNumbers,
    fontFamily: fonts.headingSemiBold,
    color: colors.textOnPrimary,
    textAlign: 'center',
  },
  clockStopped: {
    color: colors.clockStopped,
  },
  note: {
    ...text.body,
    ...tabularNumbers,
    color: colors.textOnPrimaryMuted,
    textAlign: 'center',
  },
});
