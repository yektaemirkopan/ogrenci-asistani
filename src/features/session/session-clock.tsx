import { useEffect, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import type { LiveSession } from '@/db/live-session';
import { useStrings } from '@/i18n';
import { liveClock } from '@/lib/live';
import { formatClock, formatDuration, formatTimer } from '@/lib/time';
import { colors } from '@/theme/colors';
import { layout } from '@/theme/layout';
import { fonts, tabularNumbers, text } from '@/theme/typography';

/**
 * Big clock on a card, with the state above and a note below. The card is
 * green while studying and pale while stopped; the state is also written. The timer here only redraws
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
    <View style={[styles.card, !running && styles.cardStopped]}>
      <View style={styles.rings} pointerEvents="none">
        <Svg width={340} height={340} viewBox="0 0 340 340">
          <Circle cx={170} cy={170} r={168} fill={running ? colors.textOnBrand : colors.brand} fillOpacity={0.05} />
          <Circle cx={170} cy={170} r={130} fill={running ? colors.textOnBrand : colors.brand} fillOpacity={0.06} />
        </Svg>
      </View>
      <View style={styles.tag}>
        <Text style={styles.tagLabel}>{label}</Text>
      </View>
      <Text
        accessibilityRole="timer"
        accessibilityLabel={formatDuration(studiedMs, s.units)}
        numberOfLines={1}
        adjustsFontSizeToFit
        maxFontSizeMultiplier={1.2}
        style={[styles.clock, { fontSize: Math.min(88, Math.max(52, width * 0.18)) }, !running && styles.stopped]}>
        {formatTimer(studiedMs)}
      </Text>
      <Text style={[styles.note, !running && styles.stopped]}>{note}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexGrow: 1,
    minHeight: 260,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 16,
    borderRadius: layout.radius.heroCard,
    backgroundColor: colors.brand,
  },
  cardStopped: {
    backgroundColor: colors.brandSoft,
  },
  rings: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tag: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: colors.card,
  },
  tagLabel: {
    ...text.bodyStrong,
    color: colors.primary,
  },
  clock: {
    ...tabularNumbers,
    fontFamily: fonts.headingSemiBold,
    color: colors.textOnBrand,
    textAlign: 'center',
  },
  stopped: {
    color: colors.textSecondary,
  },
  note: {
    ...text.body,
    ...tabularNumbers,
    color: colors.textOnBrand,
    textAlign: 'center',
  },
});
