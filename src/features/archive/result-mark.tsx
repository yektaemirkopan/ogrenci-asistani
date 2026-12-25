import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import type { AttemptResult } from '@/db/questions';
import { colors } from '@/theme/colors';

export const RESULT_COLORS: Record<AttemptResult, string> = {
  correct: colors.correct,
  wrong: colors.wrongButton,
  blank: colors.blankButton,
};

const PATHS: Record<AttemptResult, string> = {
  correct: 'M2.5 7.5 5.8 10.8 11.5 3.8',
  wrong: 'M3 3l8 8M11 3l-8 8',
  blank: 'M3 7h8',
};

/** Check, cross or dash, so results do not depend on color alone. */
export function ResultIcon({ result, size }: { result: AttemptResult; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 14 14" fill="none">
      <Path d={PATHS[result]} stroke={colors.card} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

/** The icon on a small colored square. The text beside it carries the meaning for screen readers. */
export function ResultMark({ result, size }: { result: AttemptResult; size: number }) {
  return (
    <View
      style={[styles.mark, { width: size, height: size, borderRadius: size / 3, backgroundColor: RESULT_COLORS[result] }]}>
      <ResultIcon result={result} size={Math.round(size * 0.62)} />
    </View>
  );
}

const styles = StyleSheet.create({
  mark: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
