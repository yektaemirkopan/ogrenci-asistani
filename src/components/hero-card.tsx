import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { colors } from '@/theme/colors';
import { layout } from '@/theme/layout';
import { text } from '@/theme/typography';

import { Icon, type IconName } from './icon';

type Props = {
  label: string;
  value: string;
  note: string;
  /** Check mark before the note, for something completed. */
  done?: boolean;
  /** Drawing at the right. */
  art: 'clock' | Extract<IconName, 'jar' | 'report'>;
};

/** Green card with the most important number of the page. */
export function HeroCard({ label, value, note, done = false, art }: Props) {
  const { width, fontScale } = useWindowDimensions();
  // Large text needs the whole width.
  const showArt = width >= 340 && fontScale <= 1.3;

  return (
    <View style={styles.card} accessible>
      <View style={styles.texts}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{value}</Text>
        <View style={styles.noteRow}>
          {done ? <Icon name="check" color={colors.textOnBrand} size={18} /> : null}
          <Text style={styles.note}>{note}</Text>
        </View>
      </View>
      {showArt ? <Art name={art} /> : null}
    </View>
  );
}

const TICKS = Array.from({ length: 12 }, (_, i) => {
  const angle = (i * Math.PI) / 6;
  const point = (r: number) => `${(54 + r * Math.sin(angle)).toFixed(1)} ${(54 - r * Math.cos(angle)).toFixed(1)}`;
  return `M${point(27)}L${point(31)}`;
}).join('');

function Art({ name }: { name: Props['art'] }) {
  return (
    <View style={styles.art}>
      <Svg width={108} height={108} viewBox="0 0 108 108" fill="none">
        <Circle cx={54} cy={54} r={52} stroke={colors.textOnBrand} strokeOpacity={0.25} />
        <Circle cx={54} cy={54} r={45} fill={colors.textOnBrand} fillOpacity={0.08} />
        <Circle cx={54} cy={54} r={38} fill={colors.textOnBrand} fillOpacity={0.14} />
        <Circle cx={90} cy={17} r={3.5} fill={colors.heroDot} />
        {name === 'clock' ? (
          <>
            <Path d={TICKS} stroke={colors.textOnBrand} strokeWidth={2} strokeLinecap="round" />
            <Path
              d="M54 35v19l12 8"
              stroke={colors.textOnBrand}
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <Circle cx={54} cy={54} r={3} fill={colors.textOnBrand} />
          </>
        ) : null}
      </Svg>
      {name === 'clock' ? null : (
        <View style={styles.artIcon}>
          <Icon name={name} color={colors.textOnBrand} size={44} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 144,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 18,
    paddingLeft: 18,
    paddingRight: 12,
    borderRadius: layout.radius.heroCard,
    backgroundColor: colors.brand,
  },
  texts: {
    flex: 1,
    gap: 4,
  },
  label: {
    ...text.bodyStrong,
    fontSize: 15,
    color: colors.textOnBrand,
  },
  value: {
    ...text.hero,
    color: colors.textOnBrand,
  },
  noteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  note: {
    ...text.small,
    flexShrink: 1,
    color: colors.textOnBrand,
  },
  art: {
    width: 108,
    height: 108,
  },
  artIcon: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
