import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';
import { text } from '@/theme/typography';

import { Icon } from './icon';

type Props = {
  /** Small capitals above the title. */
  eyebrow: string;
  title: string;
  /** Shown at the right: a date or a button. */
  children?: ReactNode;
};

/** Top of every tab. */
export function PageHeader({ eyebrow, title, children }: Props) {
  return (
    <View style={styles.header}>
      <View style={styles.titles}>
        <Text style={styles.eyebrow}>{eyebrow}</Text>
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
      </View>
      {children}
    </View>
  );
}

/** Calendar icon with a date, not a button. */
export function DatePill({ label }: { label: string }) {
  return (
    <View style={styles.pill} accessible>
      <Icon name="calendar" color={colors.brand} size={18} />
      <Text style={styles.pillLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  titles: {
    flexShrink: 1,
  },
  eyebrow: {
    ...text.eyebrow,
    color: colors.brand,
  },
  title: {
    ...text.title,
    color: colors.primary,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: colors.brandSoft,
  },
  pillLabel: {
    ...text.smallStrong,
    color: colors.primary,
  },
});
